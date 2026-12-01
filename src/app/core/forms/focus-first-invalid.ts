import { Directive, ElementRef, Injector, afterNextRender, inject } from '@angular/core';

@Directive({
  selector: 'form[appFocusFirstInvalid]',
  host: { '(submit)': 'focusFirstInvalid()', novalidate: '' },
})
export class FocusFirstInvalid {
  private readonly form = inject<ElementRef<HTMLFormElement>>(ElementRef);
  private readonly injector = inject(Injector);

  focusFirstInvalid(): void {
    afterNextRender(
      () => this.form.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      { injector: this.injector },
    );
  }
}
