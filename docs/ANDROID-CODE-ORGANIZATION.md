# Android code organisation

## File header

All newly authored Android source files begin with:

```kotlin
// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android application.
```

Use syntax appropriate to the file type. Existing source with an established third-party, generated or legacy provenance notice must retain that notice; do not replace it with a 9cr claim.

## Package map

- `data/local`: device storage and local catalogue sources.
- `data/remote`: remote service adapters.
- `data/repository`: repository implementations.
- `domain/model`: product and reading models.
- `domain/usecase`: one user-facing operation per use case.
- `di`: application and repository dependency wiring.
- `ui/screen`: route-level Compose screens.
- `ui/components`: reusable presentation components.
- `ui/viewmodel`: state holders and screen actions.
- `ui/theme`: semantic Material 3 tokens and theme setup.

## Implementation rule

Scaffold files are deliberately minimal. Replace a scaffold with a tested implementation when work begins on that feature. Do not add fake screens, empty Gradle modules or duplicate abstractions just to increase the file count.
