import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from '../../../../core/services/ToastrService/toastr-service.service';
import { AddressesService } from '../../../../core/auth/services/addresses/addresses.service';

@Component({
  selector: 'app-my-addresses',
  imports: [ReactiveFormsModule],
  templateUrl: './my-addresses.component.html',
  styleUrl: './my-addresses.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyAddressesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly addressesService = inject(AddressesService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  isLoading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  isAdding = signal<boolean>(false);
  deletingId = signal<string | null>(null);
  showAddForm = signal<boolean>(false);
  readonly skeletonItems = [1, 2];

  addressLabels = ['Home', 'Work', 'Other'];

  addressForm = this.fb.nonNullable.group({
    name: ['Home', [Validators.required, Validators.minLength(2)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    details: ['', [Validators.required, Validators.minLength(5)]],
    phone: [
      '',
      [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    ],
  });

  ngOnInit(): void {
    this.loadAddresses();
  }

  loadAddresses(): void {
    this.isLoading.set(true);
    this.hasError.set(false);
    this.addressesService
      .getLoggedUserAddresses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  toggleAddForm(): void {
    this.showAddForm.update((v) => !v);
    if (!this.showAddForm()) {
      this.addressForm.reset({ name: 'Home', city: '', details: '', phone: '' });
    }
  }

  selectLabel(label: string): void {
    this.addressForm.controls.name.setValue(label);
  }

  onAddAddress(): void {
    if (this.isAdding()) return;
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }

    this.isAdding.set(true);
    const payload = this.addressForm.getRawValue();

    this.addressesService
      .addAddress(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isAdding.set(false);
          if (res?.status === 'success') {
            this.toastr.success(
              res.message || 'Address added successfully!',
              'Success'
            );
            this.addressForm.reset({ name: 'Home', city: '', details: '', phone: '' });
            this.showAddForm.set(false);
          } else {
            this.toastr.error(res?.message || 'Failed to add address.', 'Error');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.isAdding.set(false);
          this.toastr.error(
            err?.error?.message || 'Failed to add address. Please try again.',
            'Error'
          );
        },
      });
  }

  onDeleteAddress(addressId: string): void {
    if (this.deletingId()) return;

    this.deletingId.set(addressId);
    this.addressesService
      .deleteAddress(addressId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.deletingId.set(null);
          if (res?.status === 'success') {
            this.toastr.success(
              res.message || 'Address removed successfully.',
              'Deleted'
            );
          } else {
            this.toastr.error(res?.message || 'Failed to delete address.', 'Error');
          }
        },
        error: (err: { error?: { message?: string } }) => {
          this.deletingId.set(null);
          this.toastr.error(
            err?.error?.message || 'Failed to delete address.',
            'Error'
          );
        },
      });
  }
}
