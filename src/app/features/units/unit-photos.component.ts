import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { UnitPhoto } from '../../core/api/models';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { ConfirmButtonComponent } from '../../shared/confirm-button.component';
import { PHOTO_CONTENT_TYPES, UnitsApi } from './units.api';

@Component({
  selector: 'app-unit-photos',
  imports: [ActionFeedbackComponent, ConfirmButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './unit-photos.component.html',
})
export class UnitPhotosComponent {
  private readonly api = inject(UnitsApi);

  readonly unitId = input.required<string>();
  readonly photos = input.required<UnitPhoto[]>();
  readonly changed = output<void>();
  readonly accepted = PHOTO_CONTENT_TYPES.join(',');
  readonly change = submission();

  upload(picker: HTMLInputElement): void {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file) {
      return;
    }
    if (!PHOTO_CONTENT_TYPES.includes(file.type)) {
      this.change.fail({
        status: -1,
        title: 'Formato no admitido',
        detail: 'Elige una foto JPEG, PNG o WebP.',
        errors: [],
      });
      return;
    }
    this.change.run(this.api.addPhoto(this.unitId(), file), () => {
      this.changed.emit();
      return 'Foto agregada.';
    });
  }

  remove(photo: UnitPhoto): void {
    this.change.run(this.api.removePhoto(this.unitId(), photo.id), () => {
      this.changed.emit();
      return 'Foto eliminada.';
    });
  }
}
