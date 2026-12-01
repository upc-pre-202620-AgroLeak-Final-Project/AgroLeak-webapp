import { Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { FarmApi } from '../infrastructure/farm.api';

interface FieldEntry {
  farm: { id: string; name: string };
  field: { id: string; name: string };
}

export interface SectorOption {
  id: string;
  name: string;
  fieldName: string;
  farmName: string;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class SectorCatalogService {
  constructor(private readonly api: FarmApi) {}

  load(): Observable<SectorOption[]> {
    return this.api.farms().pipe(
      switchMap(farms => {
        if (!farms.length) return of([] as FieldEntry[]);
        return forkJoin(
          farms.map(farm =>
            this.api.fields(farm.id).pipe(
              map(fields => fields.map(field => ({ farm, field }) as FieldEntry))
            )
          )
        ).pipe(map(groups => groups.flat()));
      }),
      switchMap(entries => {
        if (!entries.length) return of([] as SectorOption[]);
        return forkJoin(
          entries.map(({ farm, field }) =>
            this.api.sectors(field.id).pipe(
              map(sectors => sectors.map(sector => ({
                id: sector.id,
                name: sector.name,
                fieldName: field.name,
                farmName: farm.name,
                label: `${sector.name} · ${field.name}`
              })))
            )
          )
        ).pipe(map(groups => groups.flat()));
      })
    );
  }
}
