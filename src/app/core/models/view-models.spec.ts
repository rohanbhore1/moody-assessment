import { toIssuerViewModel, outlookToSeverity } from './view-models';
import { Issuer } from './issuer.model';

describe('view-models', () => {
  const mockIssuer: Issuer = {
    id: 'issuer-001',
    name: 'Apple Inc.',
    industry: 'Technology',
    rating: 'Aaa',
    outlook: 'Stable',
    lastUpdated: '2024-11-15T10:00:00Z',
    country: 'United States',
  };

  describe('outlookToSeverity', () => {
    it('maps Positive to success', () => expect(outlookToSeverity('Positive')).toBe('success'));
    it('maps Stable to info', () => expect(outlookToSeverity('Stable')).toBe('info'));
    it('maps Negative to danger', () => expect(outlookToSeverity('Negative')).toBe('danger'));
  });

  describe('toIssuerViewModel', () => {
    it('should include all issuer fields', () => {
      const vm = toIssuerViewModel(mockIssuer);
      expect(vm.id).toBe('issuer-001');
      expect(vm.name).toBe('Apple Inc.');
    });

    it('should compute outlookSeverity', () => {
      const vm = toIssuerViewModel(mockIssuer);
      expect(vm.outlookSeverity).toBe('info');
    });

    it('should compute ratingBadgeClass from first char lowercase', () => {
      const vm = toIssuerViewModel(mockIssuer);
      expect(vm.ratingBadgeClass).toBe('rating-a');
    });

    it('should compute formattedLastUpdated as readable string', () => {
      const vm = toIssuerViewModel(mockIssuer);
      expect(vm.formattedLastUpdated).toContain('2024');
    });

    it('should handle B-grade ratings', () => {
      const vm = toIssuerViewModel({ ...mockIssuer, rating: 'Ba1' });
      expect(vm.ratingBadgeClass).toBe('rating-b');
    });
  });
});
