import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Unit } from '../../core/api/models';
import { BadgeComponent } from '../../shared/badge.component';
import { MoneyPipe } from '../../shared/format.pipes';
import { LabelPipe } from '../../shared/labels';

@Component({
  selector: 'app-unit-table',
  imports: [RouterLink, BadgeComponent, MoneyPipe, LabelPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table class="data">
      <caption>{{ caption() }}</caption>
      <thead>
        <tr><th scope="col">Código</th><th scope="col">Edificio</th><th scope="col">Tipo</th><th scope="col">Sede cercana</th><th scope="col">Canon base</th><th scope="col">Estado</th></tr>
      </thead>
      <tbody>
        @for (unit of units(); track unit.id) {
          <tr>
            <th scope="row" data-label="Código"><a [routerLink]="['/unidades', unit.id]">{{ unit.code }}</a></th>
            <td data-label="Edificio">{{ unit.buildingName }}</td>
            <td data-label="Tipo">{{ unit.type | label: 'unitType' }}</td>
            <td data-label="Sede cercana">{{ unit.campus | label: 'campus' }}</td>
            <td data-label="Canon base">{{ unit.baseRent | money }}</td>
            <td data-label="Estado"><app-badge [value]="unit.status" set="unitStatus" /></td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UnitTableComponent {
  readonly units = input.required<Unit[]>();
  readonly caption = input.required<string>();
}
