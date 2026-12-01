import { ChangeDetectionStrategy, Component, OnDestroy, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-subscribe',
  styleUrl: './subscribe.component.css',
  templateUrl: './subscribe.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscribeComponent implements OnDestroy {
  emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  isSubscribed = signal<boolean>(false);
  showError = signal<boolean>(false);

  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  onSubscribe(): void {
    if (this.isSubscribed()) return;

    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      this.showError.set(true);
      return;
    }

    this.showError.set(false);
    this.isSubscribed.set(true);
    this.emailControl.disable();

    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
    }

    this.resetTimer = setTimeout(() => {
      this.isSubscribed.set(false);
      this.emailControl.enable();
      this.emailControl.reset();
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
    }
  }
}
