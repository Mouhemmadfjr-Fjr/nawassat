export const compoundMultipleChoiceSections = [
  {
    title: 'اختر الإجابة - النواس المركب',
    questions: [
      { question: 'العلاقة العامة للدور الخاص للنواس المركب هي:', options: ['$T_0=2\\pi\\sqrt{I_{\\Delta}/(mgd)}$', '$T_0=2\\pi\\sqrt{m/(k)}$', '$T_0=2\\pi\\sqrt{L/g}$'], correctIndex: 0, note: 'تعتمد على عزم العطالة وكتلة الجملة وبعد مركز عطالتها عن المحور.' },
      { question: 'تبسط معادلة الحركة للنواس المركب للسعات الصغيرة إلى:', options: ['$(\\theta)\'\'=-\\frac{mgd}{I_{\\Delta}}\\theta$', '$(\\theta)\'\'=-\\frac{k}{m}x$', '$(\\theta)\'\'=-\\frac{g}{L}\\sin\\theta$'], correctIndex: 0, note: 'نستخدم $\\sin\\theta\\approx\\theta$ عند $\\theta\\leq0.24\\,\\mathrm{rad}$.' },
      { question: 'طول النواس البسيط الموافق للنواس المركب هو:', options: ['$L_{eq}=I_{\\Delta}/(md)$', '$L_{eq}=md/I_{\\Delta}$', '$L_{eq}=d/I_{\\Delta}$'], correctIndex: 0, note: '$L_{eq}$ تساوي النسبة $I_\\Delta/(md)$.' },
      { question: 'عزم عطالة ساق متجانسة حول طرفها يساوي:', options: ['$I_{\\Delta/\\mathrm{ساق}}=ML^2/3$', '$I_{\\Delta/\\mathrm{ساق}}=ML^2/12$', '$I_{\\Delta/\\mathrm{ساق}}=ML^2/2$'], correctIndex: 0, note: 'نطبق هايغنز: $I_{\\Delta/\\mathrm{هايغنز}}=I_{C/\\mathrm{ساق}}+ML^2/4=ML^2/12+ML^2/4=ML^2/3$.' },
      { question: 'إذا تضاعف عزم العطالة وحده مع ثبات $m$ و$d$، فكيف يتغير الدور الخاص؟', options: ['يتضاعف', 'يزداد بمقدار العامل $\\sqrt{2}$', 'لا يتغير'], correctIndex: 1, note: 'من $T_0=2\\pi\\sqrt{I_\\Delta/(mgd)}$، يكون الدور متناسباً مع $\\sqrt{I_\\Delta}$ عند ثبات $m$ و$d$.' },
      { question: 'الحركة عند السعة الزاوية الكبيرة تكون:', options: ['غير جيبية', 'جيبية دائماً', 'انسحابية خطية'], correctIndex: 0, note: 'نحتفظ بـ $\\sin\\theta$ ولا نستخدم التقريب الجيبي.' },
      { question: 'مركز عطالة ساق بكتلة نقطية يحسب بـ:', options: ['$d=\\frac{\\sum mr}{\\sum m}$', '$d=I/(mg)$', '$d=L$'], correctIndex: 0, note: 'هو المجموع المرجح لمراكز كتل المكونات.' },
      { question: 'رد فعل المحور لا يولد عزم دوران لأن:', options: ['حامل قوته يمر بمحور الدوران', 'رد فعله أكبر من الثقل', 'المحور عمودي على الأرض'], correctIndex: 0, note: 'وبالتالي ذراعها يساوي صفراً حول المحور.' },
    ],
  },
];
