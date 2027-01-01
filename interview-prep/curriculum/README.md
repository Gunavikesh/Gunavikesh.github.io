# PrepStack curriculum contract

The current curriculum is a legacy JavaScript data model. The v1 contract in `lesson.schema.json` formalizes it without forcing a destructive conversion.

## Identity and compatibility

- The numeric `id` on every existing lesson is its stable identity. Never renumber or reuse it.
- `d` remains the zero-based reference into the existing study-day array during the compatibility period.
- The legacy fields `name`, `definition`, `example`, `run` and `use` remain supported.
- New structured lesson material belongs in optional `sections`; renderers must fall back to the legacy fields until migration is complete.
- A future normalized identifier may be derived as `lesson:<legacy-id>`, but must not replace the source ID until every consumer has been migrated.

## Required teaching standard

A lesson should be considered complete only when its topic-specific content covers, where applicable:

1. Precise definition, motivation and mental model.
2. Syntax, parameters, return values and mutation/side effects.
3. Important operations or methods with examples and complexity.
4. Step-by-step execution and at least one worked example with expected output.
5. Boundary conditions, failure modes and common misconceptions.
6. Production use, integration and operational considerations.
7. Tests and debugging approach.
8. Interview questions with defensible model answers and follow-up trade-offs.

Not every topic has a meaningful Big-O analysis or method catalogue. Mark such sections not applicable rather than filling them with generic text.

## Migration workflow

1. Inventory source IDs and references before changing curriculum data.
2. Enrich content in bounded topic batches.
3. Validate schema and examples before publishing each batch.
4. Render legacy and structured fields side by side during the transition.
5. Keep the stable ID and old route resolvable.
6. Publish a coverage report that identifies incomplete topics honestly.
