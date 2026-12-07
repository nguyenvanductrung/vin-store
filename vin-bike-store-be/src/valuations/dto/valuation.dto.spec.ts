import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateValuationDto } from './valuation.dto';

const validRequest = {
  brand_model: 'VinFast Evo200',
  document_type: 'factory_release',
  year: new Date().getFullYear(),
  odo_range: '0-5000',
  condition: 'Tốt',
  phone: '0900000000',
};

describe('CreateValuationDto', () => {
  it('accepts VinFast bikes with either accepted proof of ownership', () => {
    expect(validateSync(plainToInstance(CreateValuationDto, validRequest))).toHaveLength(0);
    expect(validateSync(plainToInstance(CreateValuationDto, {
      ...validRequest,
      document_type: 'registration',
    }))).toHaveLength(0);
  });

  it('rejects other brands and missing vehicle documents', () => {
    const otherBrand = plainToInstance(CreateValuationDto, { ...validRequest, brand_model: 'Yamaha Janus' });
    const noDocuments = plainToInstance(CreateValuationDto, { ...validRequest, document_type: 'none' });

    expect(validateSync(otherBrand).some((error) => error.property === 'brand_model')).toBe(true);
    expect(validateSync(noDocuments).some((error) => error.property === 'document_type')).toBe(true);
  });
});
