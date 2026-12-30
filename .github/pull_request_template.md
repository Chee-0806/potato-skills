## 改了什么

## 为什么

## 验证

- [ ] `python3 scripts/validate.py` 全部通过
- [ ] `python3 scripts/negative_test.py` 全部通过
- [ ] `python3 bench/run.py trigger --policy-only` 通过
- [ ] `python3 -m unittest discover -s bench -p 'test_*.py'` 通过
- [ ] 涉及使用说明时，已核对安装前提、写入行为和原作版本
- [ ] 技能数量或项目定位有变时，已核对 README、插件市场说明和 GitHub About
- [ ] 改了技能描述或新增技能时，`python3 bench/run.py trigger` 无 FAIL
- [ ] 改了技能内容时，附 bench 对照结果（带技能 vs 裸跑）
