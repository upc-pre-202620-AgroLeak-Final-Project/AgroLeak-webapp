import {ChangeDetectionStrategy,Component,inject,signal} from '@angular/core';
import {FormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatTableModule} from '@angular/material/table';
import {DeviceFacade} from '../../application/device.facade';
import {DeviceStatus,DeviceType} from '../../domain/model/device.model';
import {StatusChipComponent} from '../../../shared/ui/status-chip.component';
import {LoadingStateComponent} from '../../../shared/ui/loading-state.component';
import {I18nService} from '../../../core/i18n/i18n.service';
import {SectorCatalogService,SectorOption} from '../../../farm/application/sector-catalog.service';

@Component({
  standalone:true,
  imports:[ReactiveFormsModule,MatButtonModule,MatIconModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatTableModule,StatusChipComponent,LoadingStateComponent],
  template:`<div class="page"><div class="page-header"><div><h1 class="page-title">{{i18n.t('devices.title')}}</h1><p class="page-subtitle">{{i18n.t('devices.subtitle')}}</p></div><button mat-flat-button color="primary" (click)="showCreate.set(!showCreate())"><mat-icon>add</mat-icon>{{i18n.t('devices.new')}}</button></div>
@if(showCreate()){<section class="panel panel-body create"><form [formGroup]="form" (ngSubmit)="create()" class="form-grid"><mat-form-field appearance="outline"><mat-label>{{i18n.t('common.name')}}</mat-label><input matInput formControlName="name"></mat-form-field><mat-form-field appearance="outline"><mat-label>{{i18n.t('common.location')}}</mat-label><input matInput formControlName="location"></mat-form-field><mat-form-field appearance="outline"><mat-label>{{i18n.t('devices.type')}}</mat-label><mat-select formControlName="deviceType">@for(v of types;track v){<mat-option [value]="v">{{v}}</mat-option>}</mat-select></mat-form-field><mat-form-field appearance="outline"><mat-label>Status</mat-label><mat-select formControlName="status">@for(v of statuses;track v){<mat-option [value]="v">{{v}}</mat-option>}</mat-select></mat-form-field><mat-form-field appearance="outline"><mat-label>{{i18n.t('devices.battery')}}</mat-label><input matInput type="number" formControlName="batteryLevel"></mat-form-field><mat-form-field appearance="outline"><mat-label>Firmware</mat-label><input matInput formControlName="firmwareVersion"></mat-form-field><mat-form-field appearance="outline"><mat-label>{{i18n.t('devices.installation')}}</mat-label><input matInput type="date" formControlName="installationDate"></mat-form-field><mat-form-field appearance="outline"><mat-label>Sector</mat-label><mat-select formControlName="sectorId"><mat-option value="">Sin asignar</mat-option>@for(s of sectors();track s.id){<mat-option [value]="s.id">{{s.label}}</mat-option>}</mat-select></mat-form-field><div class="form-actions full"><button mat-flat-button color="primary" [disabled]="form.invalid">{{i18n.t('common.save')}}</button><button mat-button type="button" (click)="showCreate.set(false)">{{i18n.t('common.cancel')}}</button></div></form></section>}
@if(facade.loading()){<app-loading-state/>}@else{<section class="panel table-wrap"><table mat-table [dataSource]="facade.devices()"><ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>{{i18n.t('common.name')}}</th><td mat-cell *matCellDef="let d"><div class="device-name"><span class="type-icon"><mat-icon>{{icon(d.deviceType)}}</mat-icon></span><div><strong>{{d.name}}</strong><small>{{d.deviceType}}</small></div></div></td></ng-container><ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let d"><app-status-chip [label]="d.status" [tone]="tone(d.status)"/></td></ng-container><ng-container matColumnDef="location"><th mat-header-cell *matHeaderCellDef>{{i18n.t('common.location')}}</th><td mat-cell *matCellDef="let d">{{d.location}}</td></ng-container><ng-container matColumnDef="battery"><th mat-header-cell *matHeaderCellDef>{{i18n.t('devices.battery')}}</th><td mat-cell *matCellDef="let d">{{d.batteryLevel===null?'—':d.batteryLevel+'%'}}</td></ng-container><ng-container matColumnDef="sector"><th mat-header-cell *matHeaderCellDef>Sector</th><td mat-cell *matCellDef="let d"><span>{{sectorLabel(d.sectorId)}}</span></td></ng-container><ng-container matColumnDef="seen"><th mat-header-cell *matHeaderCellDef>Last seen</th><td mat-cell *matCellDef="let d">{{d.lastSeen?formatDate(d.lastSeen):'—'}}</td></ng-container><tr mat-header-row *matHeaderRowDef="columns"></tr><tr mat-row *matRowDef="let row;columns:columns"></tr></table></section>}</div>`,
  styles:[`.create{margin-bottom:22px}.device-name{display:flex;align-items:center;gap:10px}.device-name strong,.device-name small{display:block}.device-name small{font-size:.68rem;color:var(--ag-muted);margin-top:3px}.type-icon{width:34px;height:34px;border-radius:10px;background:#edf4e9;color:#315a42;display:grid;place-items:center}.type-icon mat-icon{font-size:19px;width:19px;height:19px}table{width:100%}th{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--ag-muted)}td{padding-top:13px!important;padding-bottom:13px!important}`],
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class DeviceListPageComponent{
  readonly facade=inject(DeviceFacade);
  readonly i18n=inject(I18nService);
  private fb=inject(FormBuilder);
  private sectorCatalog=inject(SectorCatalogService);
  readonly sectors=signal<SectorOption[]>([]);
  readonly showCreate=signal(false);
  readonly types:DeviceType[]=['GATEWAY','FLOW_SENSOR','PRESSURE_SENSOR','SOIL_MOISTURE_SENSOR','CAMERA','VALVE'];
  readonly statuses:DeviceStatus[]=['ONLINE','OFFLINE','MAINTENANCE'];
  readonly columns=['name','status','location','battery','sector','seen'];
  readonly form=this.fb.nonNullable.group({name:['',[Validators.required]],location:['',[Validators.required]],deviceType:['GATEWAY' as DeviceType,Validators.required],status:['ONLINE' as DeviceStatus,Validators.required],batteryLevel:[100,[Validators.min(0),Validators.max(100)]],firmwareVersion:['1.0.0'],installationDate:[new Date().toISOString().slice(0,10)],sectorId:['']});
  constructor(){this.facade.load().subscribe();this.sectorCatalog.load().subscribe(v=>this.sectors.set(v))}
  create(){if(this.form.invalid)return;const v=this.form.getRawValue();this.facade.create({...v,sectorId:v.sectorId||null}).subscribe(()=>{this.showCreate.set(false);this.form.patchValue({name:'',location:'',sectorId:''})})}
  tone(s:DeviceStatus){return s==='ONLINE'?'success':s==='MAINTENANCE'?'warning':'danger'}
  icon(t:DeviceType){return ({GATEWAY:'router',FLOW_SENSOR:'water',PRESSURE_SENSOR:'speed',SOIL_MOISTURE_SENSOR:'grass',CAMERA:'photo_camera',VALVE:'valve'} as Record<string,string>)[t]||'sensors'}
  sectorLabel(id:string|null){if(!id)return 'Sin asignar';return this.sectors().find(s=>s.id===id)?.label||'Sector asignado'}
  formatDate(v:string){return new Intl.DateTimeFormat('es-PE',{dateStyle:'short',timeStyle:'short'}).format(new Date(v))}
}
