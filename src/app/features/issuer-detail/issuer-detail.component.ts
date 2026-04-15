import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';

import { CardModule } from 'primeng/card';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { ButtonModule } from 'primeng/button';
import { TimelineModule } from 'primeng/timeline';
import { ChipModule } from 'primeng/chip';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';

import { selectIssuerDetailById, selectDetailLoading } from '../../store/issuers/issuers.selectors';
import { IssuerDetail, KeyDriver } from '../../core/models/issuer.model';
import { toIssuerViewModel, BreadcrumbItem } from '../../core/models/view-models';

@Component({
  selector: 'app-issuer-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    BreadcrumbModule,
    TagModule,
    ProgressBarModule,
    SkeletonModule,
    ButtonModule,
    TimelineModule,
    ChipModule,
    DividerModule,
    TooltipModule,
  ],
  templateUrl: './issuer-detail.component.html',
  styleUrl: './issuer-detail.component.scss',
})
export class IssuerDetailComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private destroy$ = new Subject<void>();

  detail: IssuerDetail | null = null;
  loading$ = this.store.select(selectDetailLoading);
  breadcrumbs: BreadcrumbItem[] = [];
  issuerId = '';
  driverGroups: { category: string; drivers: KeyDriver[] }[] = [];

  readonly driverCategoryIcons: Record<string, string> = {
    Financial: 'pi-wallet',
    Operational: 'pi-cog',
    Market: 'pi-chart-line',
    Governance: 'pi-shield',
  };

  constructor() {}

  ngOnInit(): void {
    this.issuerId = this.route.snapshot.paramMap.get('id')!;
    this.store
      .select(selectIssuerDetailById(this.issuerId))
      .pipe(takeUntil(this.destroy$))
      .subscribe((detail) => {
        this.detail = detail;
        if (detail) {
          this.breadcrumbs = [
            { label: 'Dashboard', routerLink: ['/dashboard'], icon: 'pi pi-home' },
            { label: detail.issuer.name },
          ];
          this.driverGroups = this.groupDriversByCategory(detail.keyDrivers);
        }
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goToFeedback(): void {
    this.router.navigate(['/issuer', this.issuerId, 'feedback']);
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  get issuerViewModel() {
    return this.detail ? toIssuerViewModel(this.detail.issuer) : null;
  }

  getDriverImpactSeverity(impact: string): 'success' | 'danger' | 'info' {
    if (impact === 'Positive') return 'success';
    if (impact === 'Negative') return 'danger';
    return 'info';
  }

  getDriverProgressClass(impact: string): string {
    if (impact === 'Positive') return 'p-progressbar-success';
    if (impact === 'Negative') return 'p-progressbar-danger';
    return 'p-progressbar-neutral';
  }

  getRatingActionSeverity(action: string): 'success' | 'danger' | 'info' {
    if (action === 'Upgrade') return 'success';
    if (action === 'Downgrade') return 'danger';
    return 'info';
  }

  getConfidencePercent(): number {
    return Math.round((this.detail?.aiInsight?.confidence ?? 0) * 100);
  }

  getConfidenceClass(): string {
    const pct = this.getConfidencePercent();
    if (pct >= 80) return 'high-confidence';
    if (pct >= 60) return 'med-confidence';
    return 'low-confidence';
  }

  groupDriversByCategory(drivers: KeyDriver[]): { category: string; drivers: KeyDriver[] }[] {
    const groups: Record<string, KeyDriver[]> = {};
    drivers.forEach((d) => {
      if (!groups[d.category]) groups[d.category] = [];
      groups[d.category].push(d);
    });
    return Object.entries(groups).map(([category, drivers]) => ({ category, drivers }));
  }
}
