/* Chinese version of the slide text (?lang=cn) and the version with both languages (?lang=bi, second half of this file).
   Kit.dict: exact English slide text -> Chinese, or null to drop the element, or a term that stays English with the Chinese next to it
     or below it: { beside: '…' } or { below: '…' }; size: its size (.8 of the English), mid: both lines around the place of the one.
   Kit.patterns: the same for texts with numbers, [regular expression, Chinese with $1 or a function].
   Kit.fit: per slide (for slides split from one build: the group, the build's id) what differs there: a string is the whole text;
     below: true puts the Chinese below, below: '…' another Chinese text; same: only English; x, y (coordinates of the scene) or dy (moved by):
     a new place; px: a new font size. In a key, # stands for any number.
   Kit.bi: both languages (Emir, 27 December 2026: scale and move the texts so that nothing overlaps). Without an entry the Chinese of Kit.dict stands smaller next to the English. dict and patterns: a string is the whole
     text, '|…' or { beside: '…' } another Chinese text next to the English. fit: as above.
   Kit.extras: per slide, extra Chinese texts in stage coordinates (1600 x 900): { x, y, w, text, style, show }.
   Kit.keep: texts that stay English on purpose, or regular expressions for them. tools/cn_missing.mjs lists everything that is neither here nor translated.
   New Chinese characters need a new font file: tools/chinese_font.py. Speaker notes stay English. */
Kit.dict = {
  // ---- chapters and titles
  "Gradient Boosting": { below: "梯度提升", size: .72 },
  "Agenda": "目录",
  "Opening": "开场",
  "Everyday use": "日常应用",
  "Images": "图像",
  "Tables and time series": "表格与时间序列",
  "Computing time": "计算时间",
  "Libraries": "工具库",
  "Explainability": "Explainability（可解释性）",
  "Appendix": "附录",
  "Sources": "参考文献",
  "The sales of a supermarket": "超市的销量",
  "A chatbot as a decision tree": "像决策树一样的聊天机器人",
  "What gradient boosting is": "什么是 gradient boosting（梯度提升）",
  "Where you meet it": "它用在哪里",
  "A convolution looks at neighbouring pixels": "Convolution（卷积）看的是相邻像素",
  "Pixels of an image and columns of a table": "图像的像素与表格的列",
  "Shuffled pixels and columns": "打乱像素和列",
  "Boosted trees on photos": "用 boosted trees（提升树）处理照片",
  "Two competitions and their best three teams": "两场竞赛及其前三名",
  "A sales data set": "一个销售额数据集",
  "Three frameworks for gradient boosting": "Gradient boosting（梯度提升）的三个框架",
  "Residuals and trees": "Residual（残差）与树",
  "One histogram per column": "每一列一个直方图",
  "Learning rate": "Learning rate（学习率）",
  "Computing time on tables": "表格数据的计算时间",
  "Computing time on time series": "时间序列的计算时间",
  "Coefficients and SHAP values": "系数与 SHAP 值",
  "One coefficient or one value per day": "一个系数，还是每天一个值",

  // ---- terms that stay English
  "Gradient Boosting Decision Trees": { beside: "梯度提升决策树" },
  "Decision Tree": { beside: "决策树" },
  "Decision tree": { beside: "决策树" },
  "Gradient boosting": { beside: "梯度提升" },
  "gradient boosting": { beside: "梯度提升" },
  "Convolution": { beside: "卷积" },
  "Convolutional network": { beside: "卷积神经网络" },
  "neural network": { below: "神经网络", mid: true },
  "neural networks": { below: "神经网络", mid: true },
  "Neural networks": { beside: "神经网络" },
  "boosted trees": { below: "提升树", mid: true },
  "transformers": "Transformer 模型",
  "Time series": { beside: "时间序列" },
  "split": { beside: "分裂" },
  "residual": { beside: "残差" },
  "gain": { beside: "增益" },
  "highest gain": "最大 gain 增益",
  "Multiple linear regression": { beside: "多元线性回归", size: .64 },

  // ---- words used on several slides
  "yes": "是",
  "no": "否",
  "Mon": "周一", "Tue": "周二", "Wed": "周三", "Thu": "周四", "Fri": "周五", "Sat": "周六", "Sun": "周日",
  "year": "年份",
  "month": "月份",
  "week": "周次",
  "day": "日",
  "weekday": "星期",
  "weekend": "周末",
  "date": "日期",
  "temperature": "气温",
  "discount": "折扣",
  "promotion": "促销",
  "public holiday": "公共假日",
  "days to Christmas": "距圣诞节天数",
  "sales 1 week ago": "1 周前销售额",
  "sales 4-week average": "4 周平均销售额",
  "prediction": "预测",

  // ---- use
  "a support chatbot with fixed questions": "只会问固定问题的客服机器人",
  "My internet is not working.": "我家上不了网。",
  "Is the router switched on?": "路由器开了吗？",
  "Yes": "是的。",
  "Is there a red light?": "有红灯亮吗？",
  "Please restart the router.": "请重启路由器。",
  "router on?": "路由器开着？",
  "red light?": "亮红灯？",
  "restart it": "重启",
  "switch it on": "打开电源",
  "call support": "致电客服",
  "Is it Friday": "是星期五",
  "or Saturday?": "或星期六吗？",
  "Are there fewer than": "距离圣诞节",
  "Is it September": "是九月",
  "or later?": "或更晚吗？",
  "units sold": "件",
  "inferring the sales on a single day": "推断某一天的销量",
  "Each tree consists of many yes/no decisions. Many trees form one prediction.": "每棵树由许多“是/否”判断组成，许多棵树合成一个预测。",
  "arrival times": "到达时间",
  "until 2022": "至 2022 年",
  "card payments": "银行卡支付",
  "loans": "贷款",
  "banks in the UK": "英国的银行",
  "AI applications in UK banks and insurers": "英国银行和保险公司的 AI 应用",
  "Uber Engineering 2022, Stripe 2023, Bank of England 2025. Survey: Bank of England and FCA 2024, share of the reported use cases": "Uber Engineering 2022，Stripe 2023，Bank of England 2025。调查：Bank of England 与 FCA 2024，占所报告应用案例的比例",

  // ---- image
  "Image classification": "图像分类",
  "28 × 28 pixels": "28 × 28 像素",
  "9 weights,": "9 个权重，",
  "the same everywhere": "每个位置都相同",
  "vertical edges": "垂直边缘",
  "only noise": "只剩噪声",
  "Sales prediction": "销量预测",
  "Oct": "10 月",
  "to Christmas": "距圣诞节",
  "Friday or": "是周五",
  "Saturday?": "或周六吗？",
  "same answer": "答案不变",
  "digit: MNIST": "数字：MNIST",
  "sales: Walmart (M5)": "销量：Walmart（M5）",
  "Small photos, 10 classes": "小照片，10 个类别",
  "wrong answers on CIFAR-10": "CIFAR-10 上的错误率",
  "on the pixels": "直接用像素",

  // ---- table
  "1st": "第 1 名",
  "2nd": "第 2 名",
  "3rd": "第 3 名",
  "Walmart sales": "Walmart 销量",
  "wind and solar power": "风电和太阳能发电",
  "Sales data set": "销售额数据集",
  "time series, one row per day": "时间序列，每天一行",
  "sales, thousand $": "销售额，千美元",
  "from the date": "由日期得出",
  "from the other columns": "由其他列得出",
  "made-up store": "虚构的商店",

  // ---- boost
  "University of Washington": { beside: "华盛顿大学", size: .75 },
  "Microsoft": { beside: "微软" },
  "All three work in this way": "三个框架的工作方式相同",
  "form an initial average prediction": "先用平均值作为初始预测",
  "find the best split": "寻找最佳 split",
  "week of the year": "周次（一年中的第几周）",
  "weekly sales, thousand $": "每周销售额，千美元",
  "residuals, average of both years, thousand $": "残差，两年平均，千美元",
  "sales − average": "销售额 − 平均值",
  "prediction up": "预测调高",
  "prediction down": "预测调低",
  "average of the residuals": "残差的平均值",
  "how far the loss falls": "loss（损失）下降了多少",
  "Tree 1 with all columns": "第 1 棵树：使用所有列",
  "residuals of the daily sales, added up for every column": "每日销售额的残差，按每一列分别累加",
  "true pattern": "真实规律",

  // ---- cost
  "Training time for 1,000 rows": "每 1,000 行数据的训练时间",
  "200 settings per model, median of 51 data sets": "每个模型 200 组设置，51 个数据集的中位数",
  "8 CPU cores": "8 个 CPU 核心",
  "one GPU": "1 块 GPU",
  "Weekly sales, 1,000 time series": "每周销量，1,000 条时间序列",
  "next 4 weeks": "未来 4 周",
  "sketch of one of them": "其中一条的示意图",
  "Training and forecast on the same computer": "在同一台电脑上训练和预测",
  "Kohyarnejadfard and Reavie 2026, Table 7": "Kohyarnejadfard and Reavie 2026，表 7",

  // ---- library
  "University of Washington, 2016": { beside: "华盛顿大学" },
  "Microsoft, 2017": { beside: "微软" },
  "first tree on the daily sales, corrections in thousand $; numbers: order of the splits": "每日销售额上的第一棵树，修正值单位：千美元；数字：分裂的顺序",
  "Level by level": { beside: "按层生长" },
  "all nodes of a level are split": "先分裂同一层的所有节点，",
  "before the next one": "再到下一层",
  "Penalty": { beside: "惩罚项" },
  "penalizes trees with many leaves": "惩罚叶子太多",
  "or large values in the leaves": "或叶子数值太大的树",
  "Missing values": { beside: "缺失值" },
  "every split learns": "每次分裂都学会",
  "a default side": "一个默认方向",
  "Performance": { beside: "性能" },
  "the pioneer: 17 of 29 winning": "先行者：2015 年 29 个 Kaggle",
  "Kaggle solutions in 2015 used it": "获胜方案中有 17 个用了它",
  "Leaf by leaf": { beside: "按叶子生长" },
  "the next split is placed at the": "下一次分裂选在",
  "leaf where the loss drops most": "loss（损失）下降最多的叶子",
  "usually trains faster than": "训练通常比 XGBoost 快，",
  "XGBoost, with similar accuracy": "准确率相近",
  "Symmetric trees": { beside: "对称树" },
  "one question for a whole level:": "整层只问同一个问题：",
  "less overfitting and": "更少 overfitting（过拟合），",
  "faster predictions": "预测更快",
  "often the most accurate of the": "即使用默认设置，",
  "three, even with default settings,": "也常是三者中最准确的，",
  "but slower to train": "但训练较慢",

  // ---- explain
  "effect on the sales of a day, $": "对当天销售额的影响，美元",
  "strong statistical foundation": "有坚实的统计学基础",
  "no coefficient": "没有系数",
  "average day": "平均的一天",
  "SHAP values of Friday, 12 December 2025, thousand $": "2025 年 12 月 12 日（周五）的 SHAP 值，千美元",
  "average + SHAP values = prediction": "平均值 + SHAP 值 = 预测",
  "one value per feature and day": "每个特征每天一个值",
  "effect on the sales of a day, thousand $": "对当天销售额的影响，千美元",
  "one coefficient for all days": "所有日子共用一个系数",
  "SHAP, gradient boosting": { below: "SHAP 值，梯度提升" },
  "one value for every day": "每天一个值",
  "no interval, no p-value": "没有置信区间，没有 p 值",
  "explains the model, does": "只解释模型，",
  "not test the effect": "不检验影响本身",
  "Explainability is required": "Explainability（可解释性）是必需的",
  "automated credit check: the customer has a right to an explanation": "自动信用审核：客户有权得到解释",
  "late payments": "逾期还款",
  "open loans": "未还清的贷款",
  "income": "收入",
  "application": "贷款申请",
  "refused": "拒绝",
  "decision": "决定",
  "explanation with SHAP": "用 SHAP 解释",
  "exact SHAP values, built into the libraries,": "精确的 SHAP 值，工具库自带，",
  "on a normal computer": "普通电脑就能算",
  "SHAP values are only approximated,": "SHAP 值只能近似计算，",
  "with much more effort": "计算量也大得多",
  "Court of Justice of the European Union, C-203/22, 2025; Lundberg and Lee 2017; Lundberg et al. 2018; the application is made up": "Court of Justice of the European Union, C-203/22, 2025; Lundberg and Lee 2017; Lundberg et al. 2018；贷款申请为虚构",

  // ---- sources
  "Tables": "表格",
  "Trees": "树",
  "Banks": "银行",
  "Credit check": "信用审核"
};

Kit.patterns = [
  [/^(\d+) days to Christmas\?$/, "不到 $1 天吗？"],
  [/^([+−][\d.]+) units$/, "$1 件"],
  [/^[Tt]ree (\d+)$/, "第 $1 棵树"],
  [/^([\d,]+) trees?$/, "$1 棵树"],
  [/^([\d,]+) trees, ([\d,]+) splits$/, "$1 棵树，$2 次分裂"],
  [/^average: (\d+)$/, "平均值：$1"],
  [/^week (\d+)$/, "第 $1 周"],
  [/^week ≤ (\d+)$/, "周次 ≤ $1"],
  [/^gain (\d+) %$/, "增益 $1 %"],
  [/^learning rate ([\d.]+)$/, "learning rate（学习率）$1"],
  [/^([\d.]+) min$/, "$1 分钟"],
  [/^([\d.]+) s$/, "$1 秒"],
  [/^(Mon) to (\w+)$/, function (_, a, b) { return Kit.zh(a) + '至' + Kit.zh(b); }],
  [/^discount: \+(\d+) \$ per percentage point$/, "折扣每多 1 个百分点：+$1 美元"],
  [/^discount: (\d+) splits in (\d+) trees$/, "折扣：$2 棵树中的 $1 次分裂"],
  [/^standard error (\d+) \$$/, "standard error（标准误）$1 美元"],
  [/^residual standard error ([\d,]+) \$$/, "residual standard error（残差标准误）$1 美元"],
  [/^(−[\d.]+) \$ per day$/, "每多一天 $1 美元"],
  [/^95 % interval (\S+) to (\S+)$/, "95 % 置信区间 $1 至 $2"],
  [/^the other (\d+) features$/, "其余 $1 个特征"],
  [/^([a-zA-Z ]+) = (.+)$/, function (_, a, b) { return Kit.zh(a) + ' = ' + Kit.zh(b); }]
];

Kit.fit = {
  'use-daily': { "2025": "2025 年" },
  'image-errors': { "ResNet-110": { x: 590 } },
  'boost-steps': { "Gradient boosting": { below: true, y: -16 } },
  'boost-learning-rate': { "Gradient boosting": { below: true, y: -8 } },
  'explain-contrast': { "Multiple linear regression": { below: true, size: .8, y: -16 }, "SHAP, gradient boosting": { y: 234 } },
  'appendix-sources': { "Time series": "时间序列" }
};

Kit.extras = {
  // below the marked term: gradient = −residual
  'boost-steps': [{ x: 1142, y: 289, w: 400, show: '2-3', style: 'text-align:center;font-size:28px', text: '梯度 = −残差' }]
};

Kit.keep = [/ °C$/, /(19|20)\d\d$/, /^(Rohullah|Luis|Emir|Fazzlidin|Kamrul) /, "SUPERMARKET", "Uber", "Stripe", "Yandex", "XGBoost", "LightGBM", "CatBoost", "M5", "HEFTCom", "ResNet-110", "gradient", "−residual", "M", "T", "W", "F", "S",
  "TabM", "ModernNCA", "DLinear", "N-HiTS", "Temporal Fusion Transformer", "PatchTST"];

// ================ Both languages (?lang=bi) ================
(function () {
  function each(keys, fit) { return keys.reduce(function (o, k) { o[k] = fit; return o; }, {}); }
  var COLUMNS = ["days to Christmas", "discount", "weekday", "temperature", "week", "month", "day", "weekend", "promotion", "public holiday"];
  /** The facts of a library: two or three English lines closer together, their Chinese as one line below them. */
  function fact(lines, chinese) {
    return lines.reduce(function (o, line, k) { o[line] = Object.assign({ dy: -6 - 12 * k, px: 23 }, k < lines.length - 1 ? { same: true } : { below: chinese, size: .87 }); return o; }, {});
  }
  var NODES = Object.assign(each(COLUMNS, { below: true, dy: -12, px: 20, size: .78 }), each(["Mon to Wed", "Mon to Thu", "Mon to Fri", "Mon to Sat", "≤ #", "≤ # °C", "# %"], { px: 22 }),
    { "first tree on the daily sales, corrections in thousand $; numbers: order of the splits": { below: true, y: 624, size: .9 } });

  Kit.bi.dict = {
    "transformers": "transformers",
    "Uber Engineering 2022, Stripe 2023, Bank of England 2025. Survey: Bank of England and FCA 2024, share of the reported use cases": { below: "调查：占所报告应用案例的比例", size: .95 },
    "28 × 28 pixels": { beside: "像素" },
    "digit: MNIST": "digit 数字: MNIST",
    "sales: Walmart (M5)": "sales 销量: Walmart (M5)",
    "wrong answers on CIFAR-10": { beside: "错误率" },
    "Walmart sales": { beside: "销量" },
    "find the best split": { beside: "寻找最佳分裂" },
    "week of the year": { beside: "周次" },
    "highest gain": { beside: "最大增益" },
    "how far the loss falls": { beside: "损失下降了多少" },
    "Kohyarnejadfard and Reavie 2026, Table 7": "Kohyarnejadfard and Reavie 2026, Table 7",
    "no interval, no p-value": { beside: "无区间，无 p 值" },
    "one coefficient for all days": { beside: "共用一个系数" },
    "Explainability is required": { beside: "可解释性是必需的" },
    "Court of Justice of the European Union, C-203/22, 2025; Lundberg and Lee 2017; Lundberg et al. 2018; the application is made up": { beside: "贷款申请为虚构", size: .95 }
  };
  Kit.bi.patterns = [
    [/^(\d+) days to Christmas\?$/, "|距离圣诞节不到 $1 天吗？"],
    [/^\d+ trees?$/, "|棵树"],
    [/^average: (\d+)$/, "average 平均值: $1"],
    [/^week ≤ (\d+)$/, "week ≤ $1"],
    [/^gain (\d+) %$/, "gain 增益 $1 %"],
    [/^learning rate ([\d.]+)$/, "learning rate 学习率 $1"],
    [/^[\d.]+ min$/, "|分钟"],
    [/^([\d.]+) s$/, "$1 s"],
    [/^(Mon) to (\w+)$/, "$1 to $2"],
    [/^standard error (\d+) \$$/, "standard error 标准误 $1 $"],
    [/^residual standard error ([\d,]+) \$$/, "residual standard error 残差标准误 $1 $"],
    [/^(−[\d.]+) \$ per day$/, "|每多一天"],
    [/^95 % interval (\S+) to (\S+)$/, "95 % interval 置信区间 $1 to $2"]
  ];
  Kit.bi.fit = {
    'use-chatbot': Object.assign(each(["My internet is not working.", "Is the router switched on?", "Is there a red light?", "Please restart the router."], { below: true, mid: true, px: 27 }),
      each(["router on?", "red light?", "restart it", "switch it on", "call support"], { below: true, mid: true, px: 31 })),
    // The two lines of a question, then the whole question in Chinese.
    'use-boosting': Object.assign(each(["Is it Friday", "Are there fewer than", "Is it September"], { same: true, y: -24, px: 29 }), {
      "or Saturday?": { y: 8, px: 29, below: "是星期五或星期六吗？", size: .84 }, "# days to Christmas?": { y: 8, px: 29, below: true, size: .84 }, "or later?": { y: 8, px: 29, below: "是九月或更晚吗？", size: .84 },
      "+# units": { below: true, mid: true, px: 32 }, "−# units": { below: true, mid: true, px: 32 },
      "Each tree consists of many yes/no decisions. Many trees form one prediction.": { below: true, y: 20, size: .84 } }),
    'use-daily': { "Uber Engineering 2022, Stripe 2023, Bank of England 2025. Survey: Bank of England and FCA 2024, share of the reported use cases": { y: 634 } },
    'image-position': Object.assign(each(["weekday", "month", "to Christmas", "discount"], { below: true, y: 482, px: 20 }), each(["Sat", "Oct"], { px: 30, size: .7 }), {
      "Image classification": { below: true, mid: true, px: 28 }, "Sales prediction": { below: true, mid: true, px: 28 },
      "9 weights,": { same: true, y: 250, px: 23 }, "the same everywhere": { y: 278, px: 23, below: "9 个权重，每个位置都相同", size: .9 },
      "Friday or": { same: true, y: 490, px: 27 }, "Saturday?": { y: 518, px: 27, below: "是周五或周六吗？", size: .82 },
      "+# units": { below: true, mid: true, px: 34 }, "sales: Walmart (M5)": { x: 200 } }),
    'image-errors': { "ResNet-110": { x: 590 } },
    'table-competitions': { "Walmart sales": { below: true, dy: -6, px: 27 }, "wind and solar power": { below: true, dy: -6, px: 27 }, "#": { dy: 14 } },
    'table-dataset': Object.assign(each(["date", "temperature", "discount", "public holiday", "sales, thousand $"], { below: true, y: 28, px: 28 }),
      each(["year", "month", "week", "day", "weekday", "weekend", "days to Christmas"], { below: true, y: 370, px: 20 }), each(["promotion", "sales 1 week ago", "sales 4-week average"], { below: true, y: 550, px: 20 })),
    'boost-frameworks': { "form an initial average prediction": { below: true }, "find the best split": { below: true } },
    'boost-steps': { "Gradient boosting": { below: true, y: -16 }, "prediction up": { px: 25 }, "prediction down": { px: 25 }, "average of the residuals": { px: 24 } },
    'boost-learning-rate': { "Gradient boosting": { below: true, y: -8 } },
    'boost-features': Object.assign(each(["days to Christmas", "discount", "weekday", "temperature", "week"], { below: true, y: 66, px: 24 }), each(["month", "day", "weekend", "promotion", "public holiday"], { below: true, y: 350, px: 24 })),
    'cost-table': { "# min": { px: 34 }, "# CPU cores": { below: true, px: 28 }, "one GPU": { below: true, px: 28 } },
    'library-xgboost': Object.assign({}, NODES, fact(["all nodes of a level are split", "before the next one"], "先分裂同一层的所有节点，再到下一层"),
      fact(["penalizes trees with many leaves", "or large values in the leaves"], "惩罚叶子太多或叶子数值太大的树"), fact(["every split learns", "a default side"], "每次分裂都学会一个默认方向"),
      fact(["the pioneer: 17 of 29 winning", "Kaggle solutions in 2015 used it"], "2015 年 29 个获胜方案中有 17 个用了它")),
    'library-lightgbm': Object.assign({}, NODES, fact(["the next split is placed at the", "leaf where the loss drops most"], "下一次分裂选在损失下降最多的叶子"),
      fact(["usually trains faster than", "XGBoost, with similar accuracy"], "训练通常比 XGBoost 快，准确率相近")),
    'library-catboost': Object.assign({}, NODES, fact(["one question for a whole level:", "less overfitting and", "faster predictions"], "整层只问同一个问题：过拟合更少，预测更快"),
      fact(["often the most accurate of the", "three, even with default settings,", "but slower to train"], "默认设置下也常是最准确的，但训练较慢")),
    'explain-values': Object.assign(each(["average day", "days to Christmas = #", "weekday = Fri", "week = #", "discount = # %", "the other # features", "prediction"], { below: true, dy: -12, px: 24, size: .75 }),
      each(["discount: +# $ per percentage point", "discount: # splits in # trees", "average + SHAP values = prediction"], { below: true, y: 530, px: 30 }),
      each(["standard error # $", "no coefficient", "one value per feature and day"], { y: 600 }), { "SHAP values of Friday, 12 December 2025, thousand $": { below: true, y: 4, px: 25 } }),
    'explain-contrast': Object.assign(each(["# % interval −# to −#", "one coefficient for all days", "no interval, no p-value"], { px: 25 }), {
      "Multiple linear regression": { below: true, size: .8, y: -16 }, "SHAP, gradient boosting": { y: 234 }, "one value for every day": { px: 28 },
      "explains the model, does": { same: true, px: 25 }, "not test the effect": { dy: -6, px: 25, below: "只解释模型，不检验影响本身", size: .9 } }),
    'explain-required': Object.assign(each(["late payments", "open loans", "income"], { px: 25 }), { "refused": { below: true, mid: true, px: 32 },
      "exact SHAP values, built into the libraries,": { same: true, px: 27, y: 500 }, "on a normal computer": { px: 27, y: 534, below: "精确的 SHAP 值，工具库自带，普通电脑就能算", size: .85 },
      "SHAP values are only approximated,": { same: true, px: 27, y: 500 }, "with much more effort": { px: 27, y: 534, below: "SHAP 值只能近似计算，计算量也大得多", size: .85 } }),
    'appendix-sources': each(["Tables", "Trees", "Banks", "Credit check", "Time series"], { same: true })
  };
})();
