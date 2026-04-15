import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { FeedbackFormComponent } from './feedback-form.component';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideMockStore } from '@ngrx/store/testing';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { IssuerApiService } from '../../core/services/issuer-api.service';
import { MessageService } from 'primeng/api';

const mockAuthService = {
  currentUser: { sub: 'u-001', name: 'Jane', role: 'analyst', exp: 99999999999 },
  user$: { subscribe: jest.fn() },
  isAuthenticated: true,
};

describe('FeedbackFormComponent — Form Validation', () => {
  let component: FeedbackFormComponent;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [FeedbackFormComponent, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        FormBuilder,
        provideMockStore(),
        { provide: AuthService, useValue: mockAuthService },
        { provide: MessageService, useValue: { add: jest.fn() } },
        { provide: IssuerApiService, useValue: {} },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'issuer-001' } } },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(FeedbackFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component', () => expect(component).toBeTruthy());

  describe('Step 1 - User Information', () => {
    it('step1Form should be invalid with empty fields', () => {
      expect(component.step1Form.invalid).toBe(true);
    });

    it('should validate email format', () => {
      component.step1Form.patchValue({
        analystName: 'Jane',
        analystEmail: 'not-an-email',
        role: 'credit_analyst',
      });
      expect(component.step1Form.get('analystEmail')?.hasError('email')).toBe(true);
    });

    it('step1Form should be valid with correct data', () => {
      component.step1Form.patchValue({
        analystName: 'Jane Doe',
        analystEmail: 'jane@moodys.com',
        role: 'credit_analyst',
        organization: '',
      });
      expect(component.step1Form.valid).toBe(true);
    });

    it('organization field is optional', () => {
      component.step1Form.patchValue({
        analystName: 'Jane Doe',
        analystEmail: 'jane@moodys.com',
        role: 'portfolio_manager',
      });
      expect(component.step1Form.valid).toBe(true);
    });
  });

  describe('Step 2 - Rating Feedback', () => {
    it('step2Form should be invalid without any ratings', () => {
      expect(component.step2Form.invalid).toBe(true);
    });

    it('should be invalid when only some ratings are provided', () => {
      component.step2Form.patchValue({ ratingAccuracy: 4 });
      expect(component.step2Form.invalid).toBe(true);
    });

    it('should be valid when all four ratings are provided', () => {
      component.step2Form.patchValue({
        ratingAccuracy: 4,
        driverRelevance: 3,
        aiInsightQuality: 5,
        timeliness: 4,
      });
      expect(component.step2Form.valid).toBe(true);
    });
  });

  describe('Step 3 - Detailed Feedback', () => {
    it('step3Form should be valid with all optional fields empty', () => {
      expect(component.step3Form.valid).toBe(true);
    });

    it('should fail when additionalFactors exceeds 500 characters', () => {
      component.step3Form.patchValue({ additionalFactors: 'A'.repeat(501) });
      expect(component.step3Form.get('additionalFactors')?.hasError('maxlength')).toBe(true);
    });

    it('should fail when generalComments exceeds 1000 characters', () => {
      component.step3Form.patchValue({ generalComments: 'B'.repeat(1001) });
      expect(component.step3Form.get('generalComments')?.hasError('maxlength')).toBe(true);
    });
  });

  describe('canProceedFromStep', () => {
    it('returns false on invalid step', () => {
      expect(component.canProceedFromStep(0)).toBe(false);
    });

    it('returns true on valid step', () => {
      component.step1Form.patchValue({
        analystName: 'Jane',
        analystEmail: 'jane@moodys.com',
        role: 'credit_analyst',
        organization: '',
      });
      expect(component.canProceedFromStep(0)).toBe(true);
    });
  });

  describe('driver selection', () => {
    it('adds agreeing driver when not selected', () => {
      component.toggleAgreeingDriver('driver-001');
      expect(component.step3Form.value.agreeingDrivers).toContain('driver-001');
    });

    it('removes agreeing driver when already selected', () => {
      component.toggleAgreeingDriver('driver-001');
      component.toggleAgreeingDriver('driver-001');
      expect(component.step3Form.value.agreeingDrivers).not.toContain('driver-001');
    });

    it('adds disagreeing driver when not selected', () => {
      component.toggleDisagreeingDriver('driver-002');
      expect(component.step3Form.value.disagreeingDrivers).toContain('driver-002');
    });

    it('removes disagreeing driver when already selected', () => {
      component.toggleDisagreeingDriver('driver-002');
      component.toggleDisagreeingDriver('driver-002');
      expect(component.step3Form.value.disagreeingDrivers).not.toContain('driver-002');
    });

    it('isAgreeingDriver returns true for selected driver', () => {
      component.toggleAgreeingDriver('driver-003');
      expect(component.isAgreeingDriver('driver-003')).toBe(true);
    });

    it('isDisagreeingDriver returns false for unselected driver', () => {
      expect(component.isDisagreeingDriver('driver-999')).toBe(false);
    });
  });

  describe('double submit prevention', () => {
    it('should not submit when submitAttempted is true', () => {
      component.submitAttempted = true;
      const dispatchSpy = jest.spyOn((component as any).store, 'dispatch');
      component.onSubmit();
      expect(dispatchSpy).not.toHaveBeenCalled();
    });
  });
});
