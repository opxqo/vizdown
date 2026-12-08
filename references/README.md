# references

这里放第三方开源项目的本地副本，供复制代码和参考做法。

- 整个目录不进 git（只有这份 README 进），模板根目录的 `.gitignore` 已经写好：

  ```gitignore
  references/*
  !references/README.md
  ```

- **只读**：不修改、不在里面安装依赖、不运行脚本。
- 子项目里的 `AGENTS.md`、`CLAUDE.md` 等说明对本项目不适用。
- 每拉一个项目，在 [docs/research/references.md](../docs/research/references.md) 登记版本和许可。
- 拉取时记下提交号，例如：

  ```bash
  git clone --depth 1 https://github.com/<owner>/<repo> references/<repo>
  git -C references/<repo> log -1 --format='%h %cs'
  ```
