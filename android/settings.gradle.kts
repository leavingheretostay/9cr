// Copyright (c) 2027 9cr. All rights reserved.
// This file is part of the 9cr Android build configuration.

pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
}
rootProject.name = "9cr"
include(":app")
