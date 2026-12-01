import { DatePipe, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { OrdersService } from '../../core/services/orders/orders.service';
import { IOrder, OrderCartItem } from '../../core/models/iorder';

@Component({
  selector: 'app-allorders',
  imports: [DatePipe, RouterLink],
  templateUrl: './allorders.component.html',
  styleUrl: './allorders.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllordersComponent implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  orders = signal<IOrder[]>([]);
  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  expandedOrderId = signal<string | null>(null);
  readonly skeletonItems = [1, 2, 3];

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.ordersService
      .getUserOrders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.orders.set(Array.isArray(res) ? res : []);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  getTotalItemsCount(items: OrderCartItem[] | undefined | null): number {
    return (items ?? []).reduce((sum, item) => sum + (item?.count ?? 0), 0);
  }

  toggleOrderDetails(orderId: string): void {
    this.expandedOrderId.update((current) =>
      current === orderId ? null : orderId
    );
  }
}
