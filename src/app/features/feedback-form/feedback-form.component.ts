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
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';

import { StepperModule } from 'primeng/stepper';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { RatingModule } from 'primeng/rating';
import { CheckboxModule } from 'primeng/checkbox';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { ChipModule } from 'primeng/chip';

import { IssuerActions } from '../../store/issuers/issuers.actions';
import {
  selectFeedbackSubmitting,
  selectFeedbackSuccess,
  selectIssuerDetailById,
} from '../../store/issuers/issuers.selectors';
import { FeedbackRequestDto } from '../../core/models/api.dto';
import { FeedbackFormState } from '../../core/models/view-models';
import { AuthService } from '../../core/services/auth.service';

const STORAGE_KEY_PREFIX = 'moody_feedback_';

@Component({
  selector: 'app-feedback-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    StepperModule,
    InputTextModule,
    Select,
    RatingModule,
    CheckboxModule,
    TextareaModule,
    ButtonModule,
    CardModule,
    DividerModule,
    ToastModule,
    TagModule,
    ChipModule,
  ],
  providers: [MessageService],
  templateUrl: './feedback-form.component.html',
  styleUrl: './feedback-form.component.scss',
})
export class FeedbackFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private auth = inject(AuthService);

  private destroy$ = new Subject<void>();

  issuerId = '';
  issuerName = '';
  activeStep = 0;

  step1Form!: FormGroup;
  step2Form!: FormGroup;
  step3Form!: FormGroup;

  submitting$ = this.store.select(selectFeedbackSubmitting);
  isSubmitting = false;
  submitAttempted = false;
  availableDrivers: import('../../core/models/issuer.model').KeyDriver[] = [];

  readonly roles = [
    { label: 'Credit Analyst', value: 'credit_analyst' },
    { label: 'Portfolio Manager', value: 'portfolio_manager' },
    { label: 'Risk Manager', value: 'risk_manager' },
    { label: 'Other', value: 'other' },
  ];

  readonly ratingDimensions: { key: string; label: string; hint: string }[] = [
    {
      key: 'ratingAccuracy',
      label: 'Rating Accuracy',
      hint: 'How accurate is the assigned credit rating?',
    },
    {
      key: 'driverRelevance',
      label: 'Driver Relevance',
      hint: 'Are the key drivers relevant and material to the rating?',
    },
    {
      key: 'aiInsightQuality',
      label: 'AI Insight Quality',
      hint: 'How useful is the AI-generated credit analysis?',
    },
    {
      key: 'timeliness',
      label: 'Timeliness',
      hint: 'Is the rating timely given recent market developments?',
    },
  ];

  readonly ratingLabels = ['', 'Very Poor', 'Poor', 'Fair', 'Good', 'Excellent'];

  constructor() {}

  ngOnInit(): void {
    this.issuerId = this.route.snapshot.paramMap.get('id')!;
    this.initForms();
    this.restoreFromStorage();
    this.setupAutoSave();
    this.watchSubmitState();

    // Fetch issuer name + available drivers for display
    this.store
      .select(selectIssuerDetailById(this.issuerId))
      .pipe(takeUntil(this.destroy$))
      .subscribe((detail) => {
        if (detail) {
          this.issuerName = detail.issuer.name;
          this.availableDrivers = detail.keyDrivers;
          this.cdr.markForCheck();
        }
      });

    // Pre-fill analyst info from JWT
    const user = this.auth.currentUser;
    if (user) {
      this.step1Form.patchValue({ analystName: user.name });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ─── Form Setup ────────────────────────────────────────────────────────────

  private initForms(): void {
    this.step1Form = this.fb.group({
      analystName: ['', [Validators.required, Validators.minLength(2)]],
      analystEmail: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      organization: [''],
    });

    this.step2Form = this.fb.group({
      ratingAccuracy: [null, Validators.required],
      driverRelevance: [null, Validators.required],
      aiInsightQuality: [null, Validators.required],
      timeliness: [null, Validators.required],
    });

    this.step3Form = this.fb.group({
      agreeingDrivers: [[] as string[]],
      disagreeingDrivers: [[] as string[]],
      additionalFactors: ['', Validators.maxLength(500)],
      generalComments: ['', Validators.maxLength(1000)],
    });
  }

  // ─── Navigation ────────────────────────────────────────────────────────────

  canProceedFromStep(step: number): boolean {
    if (step === 0) return this.step1Form.valid;
    if (step === 1) return this.step2Form.valid;
    if (step === 2) return this.step3Form.valid;
    return true;
  }

  nextStep(): void {
    if (!this.canProceedFromStep(this.activeStep)) {
      this.markCurrentStepDirty();
      return;
    }
    if (this.activeStep < 3) this.activeStep++;
    this.cdr.markForCheck();
  }

  prevStep(): void {
    if (this.activeStep > 0) this.activeStep--;
    this.cdr.markForCheck();
  }

  goToStep(step: number): void {
    // Only allow going back or to validated steps
    if (step < this.activeStep) {
      this.activeStep = step;
      this.cdr.markForCheck();
    }
  }

  private markCurrentStepDirty(): void {
    const form = this.getStepForm(this.activeStep);
    if (form) {
      Object.values(form.controls).forEach((ctrl) => ctrl.markAsTouched());
      this.cdr.markForCheck();
    }
  }

  private getStepForm(step: number): FormGroup | null {
    if (step === 0) return this.step1Form;
    if (step === 1) return this.step2Form;
    if (step === 2) return this.step3Form;
    return null;
  }

  // ─── Driver selection ────────────────────────────────────────────────────────

  toggleAgreeingDriver(driverId: string): void {
    const current: string[] = this.step3Form.value.agreeingDrivers ?? [];
    const updated = current.includes(driverId)
      ? current.filter((d) => d !== driverId)
      : [...current, driverId];
    this.step3Form.patchValue({ agreeingDrivers: updated });
  }

  isAgreeingDriver(driverId: string): boolean {
    return (this.step3Form.value.agreeingDrivers ?? []).includes(driverId);
  }

  toggleDisagreeingDriver(driverId: string): void {
    const current: string[] = this.step3Form.value.disagreeingDrivers ?? [];
    const updated = current.includes(driverId)
      ? current.filter((d) => d !== driverId)
      : [...current, driverId];
    this.step3Form.patchValue({ disagreeingDrivers: updated });
  }

  isDisagreeingDriver(driverId: string): boolean {
    return (this.step3Form.value.disagreeingDrivers ?? []).includes(driverId);
  }

  /** @deprecated kept for backward compat — use toggleAgreeingDriver */
  toggleCategory(cat: string): void {
    const current: string[] = this.step3Form.value.agreeingDrivers ?? [];
    const updated = current.includes(cat) ? current.filter((c) => c !== cat) : [...current, cat];
    this.step3Form.patchValue({ agreeingDrivers: updated });
  }

  // ─── Submit ─────────────────────────────────────────────────────────────────

  /**
   * exhaustMap in the effect prevents double-submit from rapid clicks.
   * We also disable the button via isSubmitting$ for UI safety.
   */
  onSubmit(): void {
    if (this.isSubmitting || this.submitAttempted) return;
    if (!this.step1Form.valid || !this.step2Form.valid || !this.step3Form.valid) {
      return;
    }
    this.submitAttempted = true;

    const payload: FeedbackRequestDto = {
      issuerId: this.issuerId,
      analystId: this.auth.currentUser?.sub ?? 'anonymous',
      step1: this.step1Form.value,
      step2: this.step2Form.value,
      step3: this.step3Form.value,
      submittedAt: new Date().toISOString(),
    };

    this.store.dispatch(IssuerActions.submitFeedback({ payload }));
    this.clearStorage();
  }

  cancel(): void {
    this.router.navigate(['/issuer', this.issuerId]);
  }

  // ─── Persistence ────────────────────────────────────────────────────────────

  private setupAutoSave(): void {
    [this.step1Form, this.step2Form, this.step3Form].forEach((form, i) => {
      form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.saveToStorage();
      });
    });
  }

  private saveToStorage(): void {
    const state: FeedbackFormState = {
      issuerId: this.issuerId,
      currentStep: this.activeStep,
      step1: this.step1Form.value,
      step2: this.step2Form.value,
      step3: this.step3Form.value,
    };
    try {
      sessionStorage.setItem(`${STORAGE_KEY_PREFIX}${this.issuerId}`, JSON.stringify(state));
    } catch {
      /* quota exceeded — non-critical */
    }
  }

  private restoreFromStorage(): void {
    try {
      const raw = sessionStorage.getItem(`${STORAGE_KEY_PREFIX}${this.issuerId}`);
      if (!raw) return;
      const state: FeedbackFormState = JSON.parse(raw);
      if (state.issuerId !== this.issuerId) return;
      if (state.step1) this.step1Form.patchValue(state.step1);
      if (state.step2) this.step2Form.patchValue(state.step2);
      if (state.step3) this.step3Form.patchValue(state.step3);
      if (state.currentStep) this.activeStep = state.currentStep;
    } catch {
      /* corrupted storage — ignore */
    }
  }

  private clearStorage(): void {
    sessionStorage.removeItem(`${STORAGE_KEY_PREFIX}${this.issuerId}`);
  }

  // ─── Submit state ────────────────────────────────────────────────────────────

  private watchSubmitState(): void {
    this.submitting$.pipe(takeUntil(this.destroy$)).subscribe((submitting) => {
      this.isSubmitting = submitting;
      this.cdr.markForCheck();
    });

    this.store
      .select(selectFeedbackSuccess)
      .pipe(takeUntil(this.destroy$))
      .subscribe((success) => {
        if (success) this.clearStorage();
      });
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  fieldError(form: FormGroup, field: string): string | null {
    const ctrl = form.get(field);
    if (!ctrl || !ctrl.touched) return null;
    if (ctrl.hasError('required')) return 'This field is required';
    if (ctrl.hasError('email')) return 'Enter a valid email address';
    if (ctrl.hasError('minlength')) {
      const req = ctrl.errors?.['minlength']?.requiredLength;
      return `Minimum ${req} characters`;
    }
    if (ctrl.hasError('maxlength')) {
      const req = ctrl.errors?.['maxlength']?.requiredLength;
      return `Maximum ${req} characters`;
    }
    if (ctrl.hasError('min')) return 'Please select a rating';
    return null;
  }

  get additionalFactorsLength(): number {
    return (this.step3Form?.value?.additionalFactors ?? '').length;
  }

  get generalCommentsLength(): number {
    return (this.step3Form?.value?.generalComments ?? '').length;
  }

  get stepLabels(): string[] {
    return ['User Information', 'Rating Feedback', 'Detailed Feedback', 'Review & Submit'];
  }

  getRoleLabel(value: string): string {
    return this.roles.find((r) => r.value === value)?.label ?? value;
  }

  getDriverTitles(ids: string[]): string[] {
    return (ids ?? []).map((id) => this.availableDrivers.find((d) => d.id === id)?.title ?? id);
  }
}
