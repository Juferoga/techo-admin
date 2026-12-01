import { ChangeDetectionStrategy, Component, OnInit, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Building, BuildingDraft, Campus, User } from '../../core/api/models';
import { FocusFirstInvalid } from '../../core/forms/focus-first-invalid';
import { FormFeedback } from '../../core/forms/form-feedback';
import { notBlank } from '../../core/forms/validators';
import { loadable } from '../../core/state/loadable';
import { Submission } from '../../core/state/submission';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { ProblemAlertComponent } from '../../shared/problem-alert.component';
import { UserDirectory } from '../users/user-directory';

@Component({
  selector: 'app-building-form',
  imports: [ReactiveFormsModule, FocusFirstInvalid, LabelPipe, ProblemAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './building-form.component.html',
})
export class BuildingFormComponent implements OnInit {
  private readonly builder = inject(NonNullableFormBuilder);
  private readonly directory = inject(UserDirectory);

  readonly building = input<Building>();
  readonly action = input.required<Submission>();
  readonly submitLabel = input.required<string>();
  readonly saved = output<BuildingDraft>();

  readonly campuses: Campus[] = optionsOf('campus');
  readonly owners = loadable<User[]>();
  readonly form = this.builder.group({
    ownerUserId: ['', Validators.required],
    name: ['', [Validators.required, notBlank]],
    address: ['', [Validators.required, notBlank]],
    city: ['Bogotá', [Validators.required, notBlank]],
    campus: ['' as Campus | '', Validators.required],
  });
  feedback!: FormFeedback;

  ngOnInit(): void {
    this.feedback = new FormFeedback(this.form, this.action());
    const building = this.building();
    if (building) {
      const { ownerUserId, name, address, city, campus } = building;
      this.form.setValue({ ownerUserId, name, address, city, campus });
    }
    this.owners.load(this.directory.members('propietarios'));
  }

  save(): void {
    if (this.feedback.accept()) {
      const value = this.form.getRawValue();
      this.saved.emit({ ...value, campus: value.campus as Campus });
    }
  }
}
