# Share Design QA with Your Team

## What to Share

Share these two items with your team:

### 1. Steering File
```
.kiro/steering/design-qa-workflow.md
```

### 2. Tests Directory
```
tests/visual-regression/
```

That's it! Everything needed is in these two locations.

## Setup for Team Members

### Step 1: Copy Files

Team member copies to their project:

```bash
# Copy steering file
mkdir -p .kiro/steering
cp design-qa-workflow.md .kiro/steering/

# Copy tests directory
mkdir -p tests
cp -r visual-regression tests/
```

### Step 2: Update Config

Edit `tests/visual-regression/design-qa-config.json`:

```json
{
  "figmaFile": "THEIR_FIGMA_FILE_KEY",
  "baseUrl": "https://their-site.com",
  "sections": {
    "their-section": {
      "nodeId": "3-3390",
      "url": "/",
      "rootSelector": ".their-section-class",
      "viewports": ["desktop"]
    }
  }
}
```

**How to get Figma file key:**
- URL: `https://www.figma.com/design/ABC123/...`
- Use: `ABC123`

**How to get node ID:**
- Select frame → Right-click → "Copy link to selection"
- URL: `...?node-id=3-3390`
- Use: `3-3390`

### Step 3: Start Testing

In Kiro chat:

```
#design-qa-workflow

Test their-section
```

Done! They'll get a report in `tests/visual-regression/reports/their-section.md`

## What They Get

✅ Automated design-to-code verification
✅ Accessibility checking
✅ SEO validation
✅ Console/network error detection
✅ Chat-based workflow (no CLI)
✅ Detailed reports with CSS fixes

## No Additional Setup Needed

- ❌ No npm packages to install
- ❌ No CLI tools needed
- ❌ No API keys to configure
- ❌ No build process
- ✅ Works immediately in Kiro chat

## Documentation Included

All documentation is in the `tests/visual-regression/` directory:

- `README.md` - Quick start guide
- `DESIGN-QA-GUIDE.md` - Detailed usage guide
- `SETUP.md` - Setup instructions
- `QUICK-REFERENCE.md` - Command reference
- `IMPLEMENTATION-COMPLETE.md` - Full details

## Support

Team members can ask in Kiro chat:
```
How do I test my footer?
Why can't the test find my header?
```

Or read the documentation files.

## Cost

Very affordable:
- First run: ~$0.01 per section
- Cached runs: ~$0.002 per section
- Monthly: ~$0.64 for 20 sections tested weekly

## Example Workflow

```
Developer implements component
    ↓
Adds to config:
{
  "hero": {
    "nodeId": "3-3390",
    "url": "/",
    "rootSelector": ".hero",
    "viewports": ["desktop"]
  }
}
    ↓
Tests in chat: "Test hero"
    ↓
Reviews report: reports/hero.md
    ↓
Fixes issues
    ↓
Re-tests: "Test hero"
    ↓
Commits when all pass
```

## Files Structure

After setup, they'll have:

```
their-project/
├── .kiro/
│   └── steering/
│       └── design-qa-workflow.md
└── tests/
    └── visual-regression/
        ├── design-qa-config.json
        ├── reports/
        ├── .cache/
        ├── README.md
        ├── DESIGN-QA-GUIDE.md
        ├── SETUP.md
        ├── QUICK-REFERENCE.md
        └── IMPLEMENTATION-COMPLETE.md
```

## That's It!

Simple to share, simple to set up, powerful results.

---

**Questions?** Check the documentation or ask in Kiro chat!
