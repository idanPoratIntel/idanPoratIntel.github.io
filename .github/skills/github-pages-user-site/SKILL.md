---
name: github-pages-user-site
description: Create or update a personal GitHub Pages site for the user's GitHub account, including repository setup, site scaffolding, Pages configuration, deployment, and validation. Use when a user asks to create, publish, or fix a user site like <username>.github.io.
---

# GitHub Pages User Site

## Purpose

Create or maintain a personal GitHub Pages site published at `https://<username>.github.io`, including uploading the repository contents when tool access allows it.

This skill is for the personal user site, not a project site. The owning repository should normally be named `<username>.github.io`.

Default profile for this draft:

- target username: `idanPoratIntel`
- preferred site type: plain static site
- preferred publishing model: direct GitHub Pages publishing without a build step unless the user asks for one

## When To Use

Use this skill when the user asks to:

- create a GitHub Pages site on their own GitHub account
- publish a personal homepage at `<username>.github.io`
- scaffold or deploy a user-site repository for GitHub Pages
- fix publishing issues for a personal GitHub Pages site
- upload the repository and return the live page address after publish

Do not use this skill for:

- GitHub Pages project sites served from a non-user repository
- organization pages unless the user explicitly says the site belongs to an org account
- non-GitHub hosting targets

## Required Inputs

- GitHub username
- preferred site type: plain HTML/CSS/JS, static site generator, or existing project
- deployment preference: direct branch publish or GitHub Actions

Optional but useful:

- repository visibility preference
- whether the agent should create or update the remote repository directly when tool access is available

If any of these are missing, ask only for what blocks the next step.

When no username is supplied and no stronger context overrides it, use `idanPoratIntel` as the default target.

## Workflow

1. Confirm the target

- Verify this is a personal user site.
- Confirm the expected repository name is `<username>.github.io`.
- Determine whether the user wants a new site, a refresh of an existing site, or a repair of a broken deployment.

2. Choose the path

- If the repository does not exist, create a new repository scaffold.
- If the repository exists and already contains a site, preserve the current stack and edit in place.
- If the repository exists but is misconfigured, fix the smallest set of settings or files needed to restore publishing.

3. Select the publishing model

- Prefer the simplest publishing model that matches the site type.
- For plain static content, branch-based Pages publishing is the default.
- For generated sites that require a build step, use GitHub Actions.

4. Scaffold or update the site

- For a new static site, create a minimal but intentional homepage with clear title, metadata, and responsive layout.
- For an existing site, keep the current structure unless the user asks for a redesign.
- Include a `404.html` only when it is useful for the chosen structure.

5. Upload or sync the repository

- If the required repository does not exist and the available tools can create it, create the remote repository with the correct name.
- If the repository already exists and tool access allows it, upload or sync the local contents to the remote repository.
- If direct remote access is not available, prepare the repository locally and state the exact manual push step that remains.
- Do not claim the site is published until the repository contents needed for Pages are actually on the remote.

6. Configure publishing

- Ensure the Pages source matches the chosen publishing model.
- If using Actions, make sure the workflow publishes the built output to Pages.
- If using branch publishing, make sure the correct branch and folder are used.

7. Validate before handoff

- Verify the repository naming matches the user-site requirement.
- Verify there is an entry page such as `index.html` or generator output.
- Verify any workflow or Pages configuration points at the correct output.
- Check for broken relative paths that would prevent the site from loading.
- Verify the remote repository contains the expected files when remote access is available.
- Verify the expected live address is derived from the actual repository type: user site or project site.

8. Finish with concrete guidance

- Summarize what was created or changed.
- State the live GitHub Pages URL, or the expected URL if GitHub still needs time to finish deployment.
- If the user asks for the page IP, explain that GitHub Pages is identified by URL/domain and does not provide a stable dedicated IP for the site.
- State any remaining manual step, such as enabling Pages in repository settings if tooling cannot do it directly.

## Decision Points

### Repository naming

- If the repository is not named `<username>.github.io`, explain that the result will be a project site unless renamed.
- If the user explicitly wants a project site instead, stop using this skill and switch to a project-site workflow.

### Existing content

- If the repository already has a framework or generator, follow that stack instead of replacing it.
- If the workspace is empty, start with the lightest viable scaffold.
- If no stack is requested, default to a plain static site.

### Publishing method

- Use branch publishing for plain static files.
- Use Actions when a build step is required or the stack already uses CI-based deployment.

### Remote access

- If GitHub repository tools are available, prefer completing the remote repository creation or upload rather than stopping at local file generation.
- If GitHub tools are unavailable, be explicit that the skill completed the local scaffold only and list the remaining push and Pages-enable steps.

### Scope control

- If the user asks for branding or content but not infrastructure changes, avoid changing deployment setup.
- If the user asks to fix deployment, prioritize configuration and validation over redesign.

## Quality Criteria

The skill is complete when:

- the repository structure matches a personal GitHub Pages site
- the repository contents are uploaded to the correct remote when tooling allows it, or the remaining manual upload step is explicit
- the chosen publishing method is configured coherently
- the site has a valid entry page and loads with relative asset paths
- the expected live URL is explicit
- the response does not promise a dedicated site IP that GitHub Pages cannot guarantee
- any manual GitHub-side step is called out clearly

## Output Expectations

Produce:

- the site scaffold or targeted fix
- the remote repository upload or a precise manual upload handoff
- any required Pages workflow or configuration
- a short validation summary
- the live URL or expected live URL after deployment
- the next manual action only if automation cannot complete it

## Example Prompts

- Create my personal GitHub Pages site for username `octocat`.
- Set up `<username>.github.io` with a simple landing page and branch-based publishing.
- Fix why my user GitHub Pages site stopped deploying.
- Convert this empty repo into my GitHub Pages user site.
- Upload my Pages repo and tell me the final page URL.

## Notes For The Agent

- Default to minimal, reversible changes.
- Preserve an existing stack when one is already present.
- Do not assume access to GitHub credentials or remote repository settings without confirming available tools.
- Ask about the username first if it is missing, because repository naming depends on it.
- Distinguish carefully between the page URL and a server IP; GitHub Pages workflows should report the URL unless the user explicitly needs DNS-level details.