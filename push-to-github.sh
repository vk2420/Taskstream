#!/usr/bin/env bash
# Run this from the project folder on your Mac:
#   cd "~/Desktop/Taskstream/Upwork agency platform"
#   bash push-to-github.sh
set -e

echo "Cleaning any leftover git state..."
rm -rf .git

echo "Initializing fresh repo..."
git init
git add -A
git commit -m "TaskStream agency portfolio: Next.js 14 + Tailwind + Framer Motion"
git branch -M main
git remote add origin https://github.com/vk2420/Taskstream.git

echo "Pushing to GitHub (you'll be asked for your GitHub username + token)..."
git push -u origin main

echo "Done. Now import the repo at https://vercel.com/new"
