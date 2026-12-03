---
# REQUIRED: Display title for project cards, page headings, and SEO fallback.
title: Example Project

# REQUIRED: Concise summary shown in project listings and metadata.
summary: A short description of the problem this project solves and its approach.

# REQUIRED: Publication date as YYYY-MM-DD. Projects are sorted newest first.
published: 2026-01-15

# REQUIRED: Current project status, for example Prototype, In progress, or Complete.
status: Prototype

# REQUIRED: At least one technology label. Use plain strings.
technologies:
  - TypeScript
  - PostgreSQL

# OPTIONAL (default false): true includes this published project in the homepage carousel.
featured: false

# OPTIONAL (default false): true hides this project from all public routes and the sitemap.
draft: false

# OPTIONAL (default true): true labels the project as demonstration content in the UI.
# Set false only when this describes genuine work you are able to publish.
demo: true

# OPTIONAL: Cover artwork. Place the file under public/images/ and use a lowercase
# kebab-case filename. The schema accepts SVG, WebP, AVIF, PNG, or JPG.
cover:
  src: /images/example-project.svg
  alt: A concise description of the project artwork

# OPTIONAL: Public GitHub repository URL. Leave this field out if unavailable.
repository: https://github.com/your-account/example-project

# OPTIONAL: Public live demo URL. Leave this field out if unavailable.
demoUrl: https://example.com

# OPTIONAL: Page-specific search and social metadata.
seo:
  title: Example Project | MMH
  description: A concise search result description for this project.
---

## Project overview

Explain what the project is, who it serves, and what you built.

## Problem statement

Describe the user or engineering problem and its constraints.

## Architecture

Describe the system boundaries and how its parts interact. Add a diagram only when it helps explain the implementation.

## Technology stack

Explain why the technologies listed in the frontmatter were selected.

## Key features

- Describe a meaningful feature and its behavior.
- Describe another feature where useful.

## Technical challenges

Explain a difficult engineering constraint and how you approached it.

## Design decisions

Record important trade-offs and why the chosen approach fit the project.

## Security

Describe relevant security controls. Do not include secrets, credentials, private URLs, or confidential details.

## Testing

Describe the test strategy and the behaviors it verifies.

## Results and learnings

Summarize verified outcomes and what you learned. Do not invent metrics or claims.
