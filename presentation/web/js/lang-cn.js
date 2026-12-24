/* Chinese version of the slide text (?lang=cn, or ?lang=bi for both languages). Filled in the final text pass.
   Kit.dict: exact English slide text -> Chinese, or null to drop the element. Technical terms stay English with the Chinese added.
   Kit.extras, Kit.biOff, Kit.biOffAll, Kit.biInline, Kit.biCn: see ../you_only_look_once/presentation/web/js/lang-cn.js for examples.
   Text set during an animation goes through Kit.say(el, text). tools/cn_missing.mjs lists untranslated text. */
Kit.dict = {
  "Gradient Boosting": "Gradient Boosting：梯度提升",
  "Agenda": "目录",
  "Opening": "开场",
  "Appendix": "附录",
  "Sources": "参考文献"
};
Kit.biCn = { "Gradient Boosting": "梯度提升" };
