import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BackendStatusComponent } from './backend-status.component';

describe('BackendStatusComponent', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackendStatusComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    vi.useRealTimers();
  });

  it('shows the suspended warning after five seconds and changes to online on a late response', () => {
    vi.useFakeTimers();
    const fixture: ComponentFixture<BackendStatusComponent> = TestBed.createComponent(BackendStatusComponent);
    fixture.detectChanges();
    const request = httpTestingController.expectOne('/api/health');

    vi.advanceTimersByTime(4999);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Verificando disponibilidade do backend');

    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Backend suspenso ou indisponível');

    request.flush({ status: 'online' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Backend Online');
    fixture.destroy();
  });

  it('shows online when the endpoint responds before the timeout', () => {
    const fixture = TestBed.createComponent(BackendStatusComponent);
    fixture.detectChanges();
    httpTestingController.expectOne('/api/health').flush({ status: 'online' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Backend Online');
    fixture.destroy();
  });
});
