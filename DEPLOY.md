# 上传到 GitHub 并部署

## 第一步：在 GitHub 创建仓库

1. 打开 [github.com/new](https://github.com/new)
2. **Repository name** 填写：`midnight-library-pomodoro`（或任意名称）
3. 选择 **Public**
4. **不要**勾选 "Add a README file"
5. 点击 **Create repository**

## 第二步：推送代码

在终端执行（将 `YOUR_USERNAME` 替换为你的 GitHub 用户名）：

```bash
cd e:\学习\深夜图书馆番茄钟

git remote add origin https://github.com/YOUR_USERNAME/midnight-library-pomodoro.git

git branch -M main

git push -u origin main
```

## 第三步：在 Vercel 部署

1. 打开 [vercel.com](https://vercel.com)
2. 点击 **Add New** → **Project**
3. 在「Import Git Repository」中找到刚推送的仓库，点击 **Import**
4. 点击 **Deploy** 等待完成即可
