import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ServerStatusService } from '../../core/services/server-status.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterModule, CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  isOpen = false;

  constructor(public statusService: ServerStatusService) {}

  toggleMenu(): void {
    this.isOpen = !this.isOpen;
  }

  fecharMenu(): void {
    this.isOpen = false;
  }

  @HostListener('document:keydown.escape')
  fecharComEscape(): void {
    this.fecharMenu();
  }
}
