import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export interface RecipeIngredientRow {
  name: string;
  weight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export class RecipeModel extends Model {
  static table = 'recipes';

  @text('name') name!: string;
  @text('ingredients') ingredientsRaw!: string;
  @text('steps') steps?: string;
  @field('total_weight') totalWeight!: number;

  @field('calories') calories!: number;
  @field('protein') protein!: number;
  @field('fat') fat!: number;
  @field('carbs') carbs!: number;

  @field('is_published') isPublished?: boolean;
  @text('author_id') authorId?: string;

  @field('created_at') createdAt!: number;

  get ingredients(): RecipeIngredientRow[] {
    try {
      return JSON.parse(this.ingredientsRaw || '[]');
    } catch {
      return [];
    }
  }
}
