import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { DocumentKind, LeaseDocument } from '../../core/api/models';
import { LinkOpener } from '../../core/files/link-opener';
import { submission } from '../../core/state/submission';
import { ActionFeedbackComponent } from '../../shared/action-feedback.component';
import { InstantPipe } from '../../shared/format.pipes';
import { LabelPipe, optionsOf } from '../../shared/labels';
import { DOCUMENT_CONTENT_TYPE, LeasesApi } from './leases.api';

@Component({
  selector: 'app-lease-documents',
  imports: [ActionFeedbackComponent, InstantPipe, LabelPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lease-documents.component.html',
})
export class LeaseDocumentsComponent {
  private readonly api = inject(LeasesApi);
  private readonly links = inject(LinkOpener);

  readonly leaseId = input.required<string>();
  readonly documents = input.required<LeaseDocument[]>();
  readonly changed = output<void>();
  readonly kinds: DocumentKind[] = optionsOf('documentKind');
  readonly accepted = DOCUMENT_CONTENT_TYPE;
  readonly upload = submission();
  readonly download = submission();

  send(kind: string, picker: HTMLInputElement): void {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file) {
      return;
    }
    if (file.type !== DOCUMENT_CONTENT_TYPE) {
      this.upload.fail({
        status: -1,
        title: 'Formato no admitido',
        detail: 'Elige un documento PDF.',
        errors: [],
      });
      return;
    }
    this.upload.run(this.api.addDocument(this.leaseId(), kind as DocumentKind, file), () => {
      this.changed.emit();
      return 'Documento agregado.';
    });
  }

  open(document: LeaseDocument): void {
    if (this.download.pending()) {
      return;
    }
    const link = this.links.openWhenReady(this.api.downloadLink(this.leaseId(), document.id));
    this.download.run(link, () => `Abriste ${document.fileName}.`);
  }
}
