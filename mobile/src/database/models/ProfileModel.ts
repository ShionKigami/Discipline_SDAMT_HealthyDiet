import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export class ProfileModel extends Model {
  static table = 'profiles';

  @text('gender') gender!: string;
  @field('age') age!: number;
  @field('height') height!: number;
  @field('weight') weight!: number;
  @field('activity_level') activityLevel!: number;
  @text('goal') goal!: string;

  @field('target_calories') targetCalories?: number;
  @field('target_protein') targetProtein?: number;
  @field('target_fat') targetFat?: number;
  @field('target_carbs') targetCarbs?: number;
  @field('target_fiber') targetFiber?: number;

  @text('target_vitamins') targetVitaminsRaw?: string;
  @text('target_minerals') targetMineralsRaw?: string;
  @text('exclusions') exclusionsRaw?: string;

  @field('updated_at') updatedAt?: number;

  get targetVitamins(): Record<string, number> | null {
    return this.targetVitaminsRaw ? JSON.parse(this.targetVitaminsRaw) : null;
  }

  get targetMinerals(): Record<string, number> | null {
    return this.targetMineralsRaw ? JSON.parse(this.targetMineralsRaw) : null;
  }

  get exclusions(): string[] {
    return this.exclusionsRaw ? JSON.parse(this.exclusionsRaw) : [];
  }
}
