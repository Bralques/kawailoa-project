-- Adds a persisted route polyline to saved trips, so the map view (route +
-- stop markers) can be redrawn later from trip history without recalculating
-- the route via the Directions API again.

alter table trips add column if not exists polyline jsonb not null default '[]'::jsonb;
