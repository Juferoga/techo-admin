import { ChangeDetectionStrategy, Component, OnInit, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, tap } from 'rxjs';
import { LeaseDraft, Unit, User } from '../../core/api/models';
import { MAXIMUM_PAGE_SIZE, fetchEveryPage } from '../../core/api/query';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { after, notBlank, wholeNumber } from '../../core/forms/validators';
import { loadable } from '../../core/state/loadable';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { MoneyPipe } from '../../shared/format.pipes';
import { LoadingComponent } from '../../shared/loading.component';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UnitsApi } from '../units/units.api';
import { UserDirectory } from '../users/user-directory';
import { LeasesApi } from './leases.api';

interface LeaseOptions {
  units: Unit[];
  tenants: User[];
}

@Component({
  selector: 'app-lease-create-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FocusFirstInvalid,
    ActionFeedbackComponent,
    LoadingComponent,
    ProblemAlertComponent,
    MoneyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lease-create.page.html',
})
export class LeaseCreatePage implements OnInit {
  private readonly api = inject(LeasesApi);
  private readonly unitsApi = inject(UnitsApi);
  private readonly directory = inject(UserDirectory);
  private readonly router = inject(Router);
  private readonly builder = inject(NonNullableFormBuilder);

  readonly requestedUnitId = input<string>(undefined, { alias: 'unidad' });
  readonly options = loadable<LeaseOptions>();
  readonly creation = submission();
  readonly form = this.builder.group({
    unitId: ['', Validators.required],
    tenantUserId: ['', Validators.required],
    rentAmount: new FormControl<number | null>(null, [Validators.required, Validators.min(1), wholeNumber]),
    paymentDay: new FormControl<number | null>(5, [Validators.required, Validators.min(1), Validators.max(28), wholeNumber]),
    startDate: ['', Validators.required],
    endDate: ['', [Validators.required, after('startDate')]],
    guarantors: this.builder.array([this.guarantor()]),
  });
  readonly feedback = new FormFeedback(this.form, this.creation, {
    rentAmount: 'Escribe el valor en pesos, sin decimales.',
    paymentDay: 'Escribe un día entre 1 y 28.',
  });

  constructor() {
    this.form.controls.startDate.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.endDate.updateValueAndValidity());
  }

  get guarantors(): FormArray<ReturnType<LeaseCreatePage['guarantor']>> {
    return this.form.controls.guarantors;
  }

  ngOnInit(): void {
    this.options.load(
      forkJoin({
        units: fetchEveryPage((page) =>
          this.unitsApi.list({ status: 'AVAILABLE', page, size: MAXIMUM_PAGE_SIZE }),
        ),
        tenants: this.directory.members('inquilinos'),
      }).pipe(tap(({ units }) => this.preselect(units))),
    );
  }

  guarantor() {
    return this.builder.group({
      fullName: ['', [Validators.required, notBlank]],
      documentNumber: ['', [Validators.required, notBlank]],
      phone: ['', [Validators.required, notBlank]],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  addGuarantor(): void {
    this.guarantors.push(this.guarantor());
  }

  removeGuarantor(index: number): void {
    this.guarantors.removeAt(index);
  }

  suggestRent(units: Unit[]): void {
    const unit = units.find((candidate) => candidate.id === this.form.controls.unitId.value);
    const rent = this.form.controls.rentAmount;
    if (unit && rent.pristine) {
      rent.setValue(unit.baseRent);
    }
  }

  create(): void {
    if (this.feedback.accept()) {
      this.creation.run(this.api.create(this.form.getRawValue() as LeaseDraft), (lease) => {
        void this.router.navigate(['/contratos', lease.id]);
        return 'Contrato creado en borrador.';
      });
    }
  }

  private preselect(units: Unit[]): void {
    const requested = this.requestedUnitId();
    if (requested && units.some((unit) => unit.id === requested)) {
      this.form.controls.unitId.setValue(requested);
      this.suggestRent(units);
    }
  }
}
