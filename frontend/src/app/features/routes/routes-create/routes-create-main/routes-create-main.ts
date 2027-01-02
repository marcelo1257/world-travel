import { Component, computed, inject, input } from '@angular/core';
import { Form, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RoutesCreateService } from '../routes-create.service';

@Component({
  selector: 'app-routes-create-main',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './routes-create-main.html',
  styleUrl: './routes-create-main.scss',
})
export class RoutesCreateMain {
  private routesCreateService = inject(RoutesCreateService);

  routeMainInfo = input.required<FormGroup>();
}
