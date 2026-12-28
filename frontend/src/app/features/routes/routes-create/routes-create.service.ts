import { Injectable, input, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root',
})
export class RoutesCreateService {
  _step = signal<number>(1);
  step = this._step.asReadonly();

  routeMainInfo = new FormGroup({
    routeTitle: new FormControl(''),
    routeDescription: new FormControl(''),
    routeNumberDays: new FormControl(''),
  });
}
