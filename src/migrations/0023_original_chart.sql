-- Patterns whose uploaded image IS the bead chart (gridded original).
-- When set, the pattern page shows the original image as the main chart
-- (with zoom) instead of the separate interactive PatternGrid section.
ALTER TABLE patterns ADD COLUMN has_original_chart INTEGER NOT NULL DEFAULT 0;
