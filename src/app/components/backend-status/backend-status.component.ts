import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

type BackendStatus = 'checking' | 'suspended' | 'online';

@Component({
  selector: 'app-backend-status',
  standalone: true,
  templateUrl: './backend-status.component.html',
  styleUrl: './backend-status.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BackendStatusComponent implements OnInit, OnDestroy {
  readonly status = signal<BackendStatus>('checking');

  private timeout?: ReturnType<typeof setTimeout>;
  private retryTimeout?: ReturnType<typeof setTimeout>;
  private request?: Subscription;

  constructor(
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.verificarDisponibilidade();
    }
  }

  ngOnDestroy(): void {
    this.limparTemporizadores();
    this.request?.unsubscribe();
  }

  private verificarDisponibilidade(): void {
    this.timeout = setTimeout(() => this.status.set('suspended'), 5000);
    this.request = this.authService.verificarBackend().subscribe({
      next: (response) => {
        this.limparTemporizadores();
        this.status.set(response.status === 'online' ? 'online' : 'suspended');
        if (response.status !== 'online') {
          this.agendarNovaTentativa();
        }
      },
      error: () => {
        this.limparTemporizadores();
        this.status.set('suspended');
        this.agendarNovaTentativa();
      }
    });
  }

  private agendarNovaTentativa(): void {
    this.retryTimeout = setTimeout(() => this.verificarDisponibilidade(), 5000);
  }

  private limparTemporizadores(): void {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = undefined;
    }
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
      this.retryTimeout = undefined;
    }
  }
}
