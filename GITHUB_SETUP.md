# 🚀 Push to GitHub - Quick Guide

## ✅ Your `.gitignore` is Ready!

Your `.gitignore` file is already configured to protect your secrets:

```
.env                    ← Your real API keys (NOT pushed to GitHub)
.env.local
.env.development
.env.test
.env.production
```

Only `.env.example` (the template without real keys) will be pushed to GitHub. ✅

## 📤 Push to GitHub (3 Steps)

### Step 1: Initialize Git (if not already done)

```bash
git init
git add .
git commit -m "Initial commit: GTM Intelligence Bot for IBM Hackathon"
```

### Step 2: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `gtm-intelligence-bot` (or your choice)
3. Description: "AI-powered GTM Intelligence Bot for Slack with IBM Watson"
4. Choose: **Public** (for hackathon visibility) or **Private**
5. **DO NOT** initialize with README (you already have one)
6. Click "Create repository"

### Step 3: Push to GitHub

```bash
# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR-USERNAME/gtm-intelligence-bot.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## 🔐 What Gets Pushed vs What Stays Local

### ✅ Pushed to GitHub (Safe)
- `.env.example` - Template with placeholder values
- All source code (`src/`)
- Documentation (README.md, etc.)
- Configuration files (package.json, tsconfig.json)
- Docker files
- Scripts

### ❌ NOT Pushed (Protected by .gitignore)
- `.env` - Your real API keys and secrets
- `node_modules/` - Dependencies (too large)
- `dist/` - Build output
- `logs/` - Log files
- `.vscode/` - IDE settings

## 📋 Before Pushing - Checklist

- [ ] Verify `.env` is in `.gitignore` (line 15) ✅
- [ ] Check `.env.example` has NO real keys ✅
- [ ] Remove any hardcoded secrets from code
- [ ] Update README.md with your info
- [ ] Test that bot works locally

## 🔍 Verify Your Secrets Are Safe

Before pushing, check what will be committed:

```bash
# See what files will be pushed
git status

# Make sure .env is NOT listed (should show as ignored)
# Only .env.example should be listed
```

If you see `.env` in the list:
```bash
# Remove it from tracking
git rm --cached .env

# Verify .gitignore has .env
cat .gitignore | grep "\.env"
```

## 📝 Good Commit Messages

```bash
# Initial commit
git commit -m "Initial commit: GTM Intelligence Bot for IBM Hackathon"

# Feature commits
git commit -m "feat: Add SERP API integration for company research"
git commit -m "feat: Add Supabase cloud database support"
git commit -m "feat: Add workspace analysis command"

# Documentation
git commit -m "docs: Add hackathon setup guide"

# Fixes
git commit -m "fix: Update environment variable validation"
```

## 🎯 Hackathon Repository Setup

### Add These Topics/Tags on GitHub

After creating the repository, add these topics:
- `ibm-hackathon`
- `slack-bot`
- `watson-ai`
- `typescript`
- `supabase`
- `gtm`
- `sales-intelligence`

### Update Repository Description

```
AI-powered GTM Intelligence Bot for Slack. Analyzes workspace conversations, 
provides real-time company intelligence, and delivers AI-powered recommendations 
using IBM Watson. Built for IBM Hackathon 2026.
```

### Add README Badges (Optional)

Add to top of README.md:
```markdown
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![IBM Watson](https://img.shields.io/badge/IBM%20Watson-BE95FF?style=for-the-badge&logo=ibm&logoColor=white)
![Slack](https://img.shields.io/badge/Slack-4A154B?style=for-the-badge&logo=slack&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
```

## 🔄 Continuous Updates

After initial push, update with:

```bash
# Make changes to your code
git add .
git commit -m "feat: Add new feature"
git push
```

## 🚨 If You Accidentally Pushed .env

If you accidentally pushed your `.env` file with real keys:

### 1. Remove from Git History
```bash
git rm --cached .env
git commit -m "Remove .env from tracking"
git push
```

### 2. Rotate All API Keys
- **Slack**: Regenerate tokens in Slack app settings
- **Supabase**: Reset service key in Supabase dashboard
- **Watson**: Regenerate API key in IBM Cloud
- **SERP API**: Regenerate API key in SERP dashboard

### 3. Update Local .env
Update your local `.env` with new keys

## ✅ Verification

After pushing, verify on GitHub:

1. Go to your repository on GitHub
2. Check that `.env` is NOT visible
3. Check that `.env.example` IS visible
4. Verify README.md displays correctly
5. Check that all documentation is there

## 🎉 You're Ready!

Your code is now safely on GitHub with all secrets protected!

Share your repository link with:
- Hackathon judges
- Team members
- Potential users

**Repository URL Format:**
```
https://github.com/YOUR-USERNAME/gtm-intelligence-bot
```

---

**Remember: `.env` stays local, `.env.example` goes to GitHub!** 🔐