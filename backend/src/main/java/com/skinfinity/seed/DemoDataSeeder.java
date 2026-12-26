package com.skinfinity.seed;

import com.skinfinity.category.Category;
import com.skinfinity.category.CategoryRepository;
import com.skinfinity.concern.SkinConcern;
import com.skinfinity.concern.SkinConcernRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Seeds the catalog taxonomy (categories + skin concerns) on first boot when the
 * tables are empty. Product rows are NOT created here — manage those through the app
 * or an admin tool; this keeps demo data minimal and honest.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final CategoryRepository categoryRepository;
    private final SkinConcernRepository concernRepository;

    public DemoDataSeeder(CategoryRepository categoryRepository, SkinConcernRepository concernRepository) {
        this.categoryRepository = categoryRepository;
        this.concernRepository = concernRepository;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() == 0) {
            seedCategories();
        }
        if (concernRepository.count() == 0) {
            seedConcerns();
        }
    }

    private void seedCategories() {
        Object[][] categories = {
                {"New", "new", "Latest arrivals in K-beauty", 1},
                {"Cleanser", "cleanser", "Double cleanse your way to clear skin", 2},
                {"Toner", "toner", "Balance and hydrate your skin", 3},
                {"Ampoule & Serum", "ampoule-serum", "Concentrated treatments for targeted concerns", 4},
                {"Moisturizer", "moisturizer", "Lock in hydration and protect your skin", 5},
                {"Mask & Treatment", "mask-treatment", "Weekly treats for glowing skin", 6},
                {"Sunscreen", "sunscreen", "Essential daily protection", 7},
                {"Lip Care", "lip-care", "Nourish and protect your lips", 8},
                {"Sets", "sets", "Curated skincare routines", 9},
                {"Merchandise", "merchandise", "Tools and accessories", 10},
        };

        for (Object[] row : categories) {
            categoryRepository.save(Category.builder()
                    .name((String) row[0])
                    .slug((String) row[1])
                    .description((String) row[2])
                    .displayOrder((Integer) row[3])
                    .build());
        }
        log.info("Seeded {} categories", categories.length);
    }

    private void seedConcerns() {
        Object[][] concerns = {
                {"Acne & Breakout", "acne-breakout", "Combat blemishes and prevent future breakouts", 1},
                {"Pores", "pores", "Minimize and refine enlarged pores", 2},
                {"Dullness & Tone", "dullness-tone", "Brighten and even out skin tone", 3},
                {"Wrinkles", "wrinkles", "Reduce fine lines and improve elasticity", 4},
                {"Sensitive Skin", "sensitive-skin", "Gentle care for reactive skin", 5},
                {"Dry & Dehydrated Skin", "dry-dehydrated", "Intense hydration and moisture barrier repair", 6},
        };

        for (Object[] row : concerns) {
            concernRepository.save(SkinConcern.builder()
                    .name((String) row[0])
                    .slug((String) row[1])
                    .description((String) row[2])
                    .displayOrder((Integer) row[3])
                    .build());
        }
        log.info("Seeded {} skin concerns", concerns.length);
    }
}
