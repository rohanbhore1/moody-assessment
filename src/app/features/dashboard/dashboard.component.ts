import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  Subject,
  combineLatest,
  BehaviorSubject,
  switchMap,
  debounceTime,
  distinctUntilChanged,
  takeUntil,
  startWith,
} from 'rxjs';
import { Store } from '@ngrx/store';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { BadgeModule } from 'primeng/badge';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { IssuerActions } from '../../store/issuers/issuers.actions';
import {
  selectAllIssuers,
  selectIssuersLoading,
  selectIssuersError,
  selectSearchTerm,
} from '../../store/issuers/issuers.selectors';
import { DataWorkerService } from '../../core/services/data-worker.service';
import { IssuerViewModel, toIssuerViewModel } from '../../core/models/view-models';
import { Issuer } from '../../core/models/issuer.model';

interface SortEvent {
  column: keyof Issuer;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    TagModule,
    BadgeModule,
    ProgressSpinnerModule,
    SkeletonModule,
    TooltipModule,
    IconFieldModule,
    InputIconModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private workerService = inject(DataWorkerService);
  private cdr = inject(ChangeDetectorRef);

  private destroy$ = new Subject<void>();
  private search$ = new BehaviorSubject<string>('');
  private sort$ = new BehaviorSubject<SortEvent | null>(null);

  loading$ = this.store.select(selectIssuersLoading);
  error$ = this.store.select(selectIssuersError);

  displayedIssuers: IssuerViewModel[] = [];
  searchValue = '';
  isWorkerProcessing = false;

  readonly columns: { field: keyof Issuer; header: string }[] = [
    { field: 'name', header: 'Issuer Name' },
    { field: 'industry', header: 'Industry' },
    { field: 'country', header: 'Country' },
    { field: 'rating', header: 'Rating' },
    { field: 'outlook', header: 'Outlook' },
    { field: 'lastUpdated', header: 'Last Updated' },
  ];

  ngOnInit(): void {
    this.store.dispatch(IssuerActions.loadIssuers());
    this.setupReactiveTable();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(term: string): void {
    this.store.dispatch(IssuerActions.setSearchTerm({ term }));
    this.search$.next(term);
  }

  onSort(event: { field: string; order: number }): void {
    const sortEvt: SortEvent = {
      column: event.field as keyof Issuer,
      direction: event.order === 1 ? 'asc' : 'desc',
    };
    this.sort$.next(sortEvt);
  }

  navigateToDetail(issuer: IssuerViewModel): void {
    this.router.navigate(['/issuer', issuer.id]);
  }

  retry(): void {
    this.store.dispatch(IssuerActions.loadIssuers());
  }

  trackById(_: number, issuer: IssuerViewModel): string {
    return issuer.id;
  }

  private setupReactiveTable(): void {
    const debSearch$ = this.search$.pipe(debounceTime(300), distinctUntilChanged(), startWith(''));

    combineLatest([
      this.store.select(selectAllIssuers),
      debSearch$,
      this.sort$.pipe(startWith(null)),
    ])
      .pipe(
        switchMap(([issuers, term, sortEvt]) => {
          this.isWorkerProcessing = true;
          this.cdr.markForCheck();
          // Filter first, then sort — both via worker
          const filtered = term.trim()
            ? issuers.filter(
                (i) =>
                  i.name.toLowerCase().includes(term.toLowerCase()) ||
                  i.industry.toLowerCase().includes(term.toLowerCase()) ||
                  i.country.toLowerCase().includes(term.toLowerCase()),
              )
            : issuers;

          if (!sortEvt) {
            this.isWorkerProcessing = false;
            return [filtered.map(toIssuerViewModel)];
          }

          return this.workerService
            .sort<Issuer>(filtered, sortEvt.column, sortEvt.direction)
            .pipe(switchMap((sorted) => [sorted.map(toIssuerViewModel)]));
        }),
        takeUntil(this.destroy$),
      )
      .subscribe((results) => {
        this.displayedIssuers = results;
        this.isWorkerProcessing = false;
        this.cdr.markForCheck();
      });
  }
}
