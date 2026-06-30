# Webstay — Deploy to Render

This is a standard Vite + React project, ready to deploy.

## 1. Push to GitHub
```
cd webstay-deploy
git init
git add .
git commit -m "Webstay demo"
```
Create a new repo on GitHub, then:
```
git remote add origin <your-repo-url>
git push -u origin main
```

## 2. Deploy on Render
1. Go to render.com and sign in (GitHub login is easiest).
2. Click **New +** → **Static Site**.
3. Connect the GitHub repo you just pushed.
4. Set:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
5. Click **Create Static Site**.

Render will build and deploy automatically, giving you a live URL like
`https://webstay-demo.onrender.com` that you can share for the demo.
Any future `git push` will auto-redeploy.

## Local testing (optional)
```
npm install
npm run dev
```
