import { Component, inject } from '@angular/core';
import { UserInfoService } from '../../../core/user-info/user-info.service';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-profile-dashboard',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-dashboard.html',
  styleUrl: './profile-dashboard.scss',
})
export class ProfileDashboard {
  private UsersService = inject(UserInfoService);
  private messageService = inject(MessageService);

  userInfo = this.UsersService.userInfo();

  bioForm = new FormGroup({
    bio: new FormControl(this.userInfo?.bio),
  });

  bioUpdater() {
    if (this.bioForm.value.bio === undefined) {
      this.messageService.add({
        severity: 'error',
        summary: 'BIO_UPDATE',
        detail: 'Error updating bio',
        life: 3000,
      });
      return;
    }
    this.UsersService.patchUserBioUpdate(this.bioForm.value.bio).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: response.code,
          detail: response.message,
          life: 3000,
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'BIO_UPDATE',
          detail: 'Error updating your bio',
          life: 3000,
        });
      },
    });
  }
}
