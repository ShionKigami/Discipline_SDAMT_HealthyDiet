import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export class FoodModel extends Model {
  static table = 'products';

  @text('name') name!: string;
  @field('calories') calories!: number;
  @field('protein') protein!: number;
  @field('fat') fat!: number;
  @field('carbs') carbs!: number;

  @field('fiber') fiber?: number;
  @text('vitamins') vitaminsRaw?: string;
  @text('minerals') mineralsRaw?: string;

  @field('is_global') isGlobal!: boolean;
  @text('barcode') barcode?: string;
  @text('brand') brand?: string;

  @field('created_at') createdAt!: number;

  get vitamins(): Record<string, number> | null {
    return this.vitaminsRaw ? JSON.parse(this.vitaminsRaw) : null;
  }

  get minerals(): Record<string, number> | null {
    return this.mineralsRaw ? JSON.parse(this.mineralsRaw) : null;
  }
}
