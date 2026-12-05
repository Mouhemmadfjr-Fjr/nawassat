export const compoundTheorySections = [
  {
    id: 'compound-theory-1',
    title: 'السؤال النظري -1',
    questions: [
      {
        question: 'عرّف النواس الثقلي، ثم ادرس حركته تحريكياً.',
        answer: [
          {
            type: 'state',
            title: 'تعريف النواس الثقلي',
            tone: 'study',
            content: [
              { type: 'text', text: 'جسم ثقيل يهتز بتأثير ثقله فقط حول محور دوران أفقي ثابت عمودي على مستويه، ولا يمر من مركز عطالته.' },
            ],
          },
          {
            type: 'state',
            title: 'الجملة المدروسة',
            tone: 'study',
            content: [
              { type: 'text', text: 'جسم صلب.' },
            ],
          },
          {
            type: 'state',
            title: 'جملة المقارنة',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'خارجية.' },
            ],
          },
          {
            type: 'state',
            title: 'القوى الخارجية المؤثرة',
            tone: 'forces',
            content: [
              { type: 'text', text: 'القوى الخارجية المؤثرة: ثقل الجسم w⃗ = m g⃗ ومؤثره في مركز العطالة C، ورد فعل محور الدوران R⃗ ومؤثره على المحور Δ.' },
            ],
          },
          {
            type: 'state',
            title: 'تطبيق نظرية التسارع الزاوي',
            tone: 'proof',
            content: [
              { type: 'equation', latex: '\\sum\\vec{\\Gamma}_{F/\\Delta}=I_\\Delta\\vec{\\alpha}' },
              { type: 'equation', latex: '\\vec{\\Gamma}_{\\vec{w}/\\Delta}+\\vec{\\Gamma}_{\\vec{R}/\\Delta}=I_\\Delta\\vec{\\alpha}' },
              { type: 'text', text: 'عزم رد فعل محور الدوران معدوم لأن حامل القوة يلاقي محور الدوران في كل لحظة. وبما أن OC = d و d′ = OC sin θ، فإن عزم قوة الثقل سالب لأنه يعاكس جهة الدوران:' },
              { type: 'equation', latex: '\\vec{\\Gamma}_{\\vec{R}/\\Delta}=0,\\qquad \\Gamma_{\\vec{w}/\\Delta}=-mgd\\sin\\theta' },
              { type: 'equation', latex: 'I_\\Delta\\vec{\\alpha}=-mgd\\sin\\theta,\\qquad \\vec{\\alpha}=\\ddot{\\vec{\\theta}}' },
              { type: 'equation', latex: '\\boxed{\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\sin\\theta}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 39.',
      },
    ],
  },
  {
    id: 'compound-theory-2',
    title: 'السؤال النظري -14',
    questions: [
      {
        question: "انطلاقاً من العلاقة $\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\sin\\theta$، ومن أجل سعات صغيرة أقل من $0.24\\,\\mathrm{rad}$، برهن أن الحركة جيبية دورانية ثم استنتج عبارة دورها الخاص (دورة 2014 الثانية – 2021 الثانية).",
        answer: [
          {
            type: 'state',
            title: 'المعادلة التفاضلية للحركة',
            tone: 'study',
            content: [
              { type: 'text', text: 'بما أن المعادلة تتضمن $\\sin\\theta$، فحلها ليس جيبياً. ندرس الحركة في حالة السعات الزاوية الصغيرة:' },
              { type: 'equation', latex: '\\theta_{\\max}\\leq 0.24\\,\\mathrm{rad}\\;(14^\\circ),\\qquad \\sin\\theta\\approx\\theta' },
              { type: 'text', text: 'بالتعويض عن $\\sin\\theta$ بالزاوية $\\theta$ في العلاقة المعطاة نحصل على:' },
              { type: 'equation', latex: '\\ddot{\\theta}=-\\frac{mgd}{I_\\Delta}\\theta\\qquad(1)' },
            ],
          },
          {
            type: 'state',
            title: 'الحل الجيبي واشتقاقه',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'المعادلة التفاضلية من المرتبة الثانية تقبل حلاً جيبياً من الشكل:' },
              { type: 'equation', latex: '\\theta=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
              { type: 'text', text: 'باشتقاق تابع المطال مرتين بالنسبة إلى الزمن:' },
              { type: 'equation', latex: '\\dot{\\theta}=-\\omega_0\\theta_{\\max}\\sin(\\omega_0t+\\varphi)' },
              { type: 'equation', latex: '\\ddot{\\theta}=-\\theta_{\\max}\\omega_0^2\\cos(\\omega_0t+\\varphi)=-\\omega_0^2\\theta\\qquad(2)' },
            ],
          },
          {
            type: 'state',
            title: 'مطابقة المعادلتين واستنتاج النبض الخاص',
            tone: 'forces',
            content: [
              { type: 'text', text: 'بالمساواة بين العلاقتين (1) و(2):' },
              { type: 'equation', latex: '-\\omega_0^2\\theta=-\\frac{mgd}{I_\\Delta}\\theta' },
              { type: 'equation', latex: '\\omega_0^2=\\frac{mgd}{I_\\Delta}\\quad\\Longrightarrow\\quad\\boxed{\\omega_0=\\sqrt{\\frac{mgd}{I_\\Delta}}>0}' },
              { type: 'text', text: 'إذن الحركة جيبية دورانية بشرط أن يكون النبض الخاص موجباً.' },
            ],
          },
          {
            type: 'state',
            title: 'استنتاج علاقة الدور وخصائصه',
            tone: 'proof',
            content: [
              { type: 'equation', latex: 'T_0=\\frac{2\\pi}{\\omega_0}=\\boxed{2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}}' },
            ],
          },
          {
            type: 'state',
            title: 'دلالات الرموز',
            tone: 'study',
            content: [
              { type: 'text', text: '$I_\\Delta$: عزم عطالة الجملة حول محور الدوران، ويقاس بـ $\\mathrm{kg\\cdot m^2}$.' },
              { type: 'text', text: '$d=OC$: بُعد مركز العطالة $C$ عن محور الدوران، ويقاس بـ $\\mathrm{m}$.' },
              { type: 'text', text: '$m$: كتلة الجملة، وتقاس بـ $\\mathrm{kg}$.' },
              { type: 'text', text: '$T_0$: دور الحركة، ويقاس بـ $\\mathrm{s}$.' },
            ],
          },
          {
            type: 'state',
            title: 'ملاحظات حول الدور والسعة',
            tone: 'forces',
            content: [
              { type: 'text', text: 'في حالة السعات الصغيرة لا يتغير الدور بتغير سعة الزاوية. أما عند السعات الكبيرة فتصبح الحركة غير جيبية دورانية ويتغير الدور مع السعة، ويعطى تقريباً بالعلاقة:' },
              { type: 'equation', latex: 'T_0^{\\prime}\\approx T_0\\left(1+\\frac{\\theta_{\\max}^{2}}{16}\\right)' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — السؤال النظري 14، ص 39-40.',
      },
    ],
  },
  {
    id: 'compound-theory-15',
    title: 'السؤال النظري -15',
    questions: [
      {
        question: 'عرّف النواس الثقلي البسيط من الناحيتين النظرية والعملية، وادرس حركة كرته، ثم استنتج طبيعة الحركة وعلاقة الدور الخاص في حالة الزوايا الصغيرة.',
        questionDiagram: 'compound-simple-pendulum-q15',
        answer: [
          {
            type: 'state',
            title: 'تعريف النواس الثقلي البسيط',
            tone: 'study',
            content: [
              { type: 'text', text: 'نظرياً: نقطة مادية تتذبذب بفعل ثقلها، وتبقى على بعد ثابت $L$ من محور أفقي ثابت.' },
              { type: 'text', text: 'عملياً: كرة صغيرة كثيفة معلقة بخيط خفيف مهمل الكتلة وغير قابل للتمدد، وطوله أكبر بكثير من نصف قطر الكرة.' },
            ],
          },
          {
            type: 'state',
            title: 'الجملة والقوى المؤثرة',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'الجملة المدروسة هي الكرة، ونعد مرجع الأرض غاليلياً ونهمل مقاومة الهواء.' },
              { type: 'text', text: 'تؤثر في الكرة قوة الثقل $\\vec{W}=m\\vec{g}$ وشد الخيط $\\vec{T}$.' },
              { type: 'equation', latex: '\\sum\\vec{F}=m\\vec{a},\\qquad \\vec{W}+\\vec{T}=m\\vec{a}' },
            ],
          },
          {
            type: 'state',
            title: 'المعادلة التفاضلية للحركة',
            tone: 'forces',
            content: [
              { type: 'text', text: 'نسقط قانون نيوتن الثاني على المماس للمسار، باتجاه ازدياد $\\theta$.' },
              { type: 'text', text: 'مركبة الثقل المماسية هي $-mg\\sin\\theta$، بينما مركبة شد الخيط على المماس معدومة.' },
              { type: 'equation', latex: '-mg\\sin\\theta=m a_t' },
              { type: 'text', text: 'التسارع المماسي $a_t=L\\alpha=L\\ddot{\\theta}$، حيث $L$ طول الخيط.' },
              { type: 'equation', latex: '-mg\\sin\\theta=mL\\ddot{\\theta}\\quad\\Longrightarrow\\quad\\boxed{\\ddot{\\theta}=-\\frac{g}{L}\\sin\\theta}' },
            ],
          },
          {
            type: 'state',
            title: 'تقريب الزاوية الصغيرة',
            tone: 'study',
            content: [
              { type: 'text', text: 'عندما تكون السعة الزاوية صغيرة، $\\theta_{\\max}\\leq0.24\\,\\mathrm{rad}\\;(14^\\circ)$، نستخدم التقريب $\\sin\\theta\\approx\\theta$.' },
              { type: 'equation', latex: '\\ddot{\\theta}=-\\frac{g}{L}\\theta\\qquad(1)' },
            ],
          },
          {
            type: 'state',
            title: 'الحل الجيبي ومطابقة المعادلات',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'تقبل المعادلة التفاضلية من المرتبة الثانية حلاً جيبياً بالشكل:' },
              { type: 'equation', latex: '\\theta=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
              { type: 'text', text: 'باشتقاق تابع المطال مرتين بالنسبة إلى الزمن نحصل على:' },
              { type: 'equation', latex: '\\ddot{\\theta}=-\\theta_{\\max}\\omega_0^2\\cos(\\omega_0t+\\varphi)=-\\omega_0^2\\theta\\qquad(2)' },
              { type: 'text', text: 'بمطابقة العلاقتين (1) و(2):' },
              { type: 'equation', latex: '\\omega_0^2=\\frac{g}{L}\\quad\\Longrightarrow\\quad\\boxed{\\omega_0=\\sqrt{\\frac{g}{L}}>0}' },
              { type: 'text', text: 'إذن حركة النواس جيبية دورانية في مجال الزوايا الصغيرة.' },
            ],
          },
          {
            type: 'state',
            title: 'الدور الخاص',
            tone: 'proof',
            content: [
              { type: 'equation', latex: 'T_0=\\frac{2\\pi}{\\omega_0}=\\boxed{2\\pi\\sqrt{\\frac{L}{g}}}' },
              { type: 'text', text: 'في شرط الزاوية الصغيرة لا يعتمد الدور على كتلة الكرة ولا على سعة الاهتزاز.' },
            ],
          },
          {
            type: 'state',
            title: 'دلالات الرموز',
            tone: 'study',
            content: [
              { type: 'text', text: '$\\theta$: زاوية انحراف الخيط عن الشاقول، وتقاس بـ $\\mathrm{rad}$.' },
              { type: 'text', text: '$\\theta_{\\max}$: سعة الاهتزاز الزاوية، وتقاس بـ $\\mathrm{rad}$.' },
              { type: 'text', text: '$L$: طول الخيط من نقطة التعليق إلى مركز الكرة، ويقاس بـ $\\mathrm{m}$.' },
              { type: 'text', text: '$m$: كتلة الكرة، وتقاس بـ $\\mathrm{kg}$.' },
              { type: 'text', text: '$g$: تسارع الجاذبية الأرضية، ويقاس بـ $\\mathrm{m\\,s^{-2}}$.' },
              { type: 'text', text: '$\\omega_0$: النبض الخاص، ويقاس بـ $\\mathrm{rad\\,s^{-1}}$، و$\\varphi$ هو الطور الابتدائي ويقاس بـ $\\mathrm{rad}$.' },
              { type: 'text', text: '$T_0$: الدور الخاص، ويقاس بالثانية.' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — السؤال النظري 15، ص 40–41.',
      },
    ],
  },
  {
    id: 'compound-theory-3',
    title: 'السؤال النظري -3',
    questions: [
      {
        question: 'انطلاقاً من العلاقة العامة للدور الخاص للنواس الثقلي المركب في حالة السعات الصغيرة، استنتج العلاقة المعبرة عن الدور الخاص للنواس الثقلي البسيط.',
        answer: [
          {
            type: 'state',
            title: 'العلاقة العامة لدور النواس الثقلي المركب',
            tone: 'study',
            content: [
              { type: 'equation', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}' },
            ],
          },
          {
            type: 'state',
            title: 'التطبيق على النواس الثقلي البسيط',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'في النواس الثقلي البسيط يكون بُعد مركز العطالة عن محور الدوران d=L، وعزم العطالة حول المحور IΔ=mL².' },
              { type: 'equation', latex: 'd=L,\\qquad I_\\Delta=mL^2' },
            ],
          },
          {
            type: 'state',
            title: 'استنتاج علاقة الدور الخاص',
            tone: 'proof',
            content: [
              { type: 'text', text: 'بالتعويض عن d وIΔ في العلاقة العامة للدور:' },
              { type: 'equation', latex: 'T_0=2\\pi\\sqrt{\\frac{mL^2}{mgL}}=\\boxed{2\\pi\\sqrt{\\frac{L}{g}}}' },
              { type: 'text', text: 'وهذه علاقة الدور الخاص للنواس الثقلي البسيط في حالة السعات الصغيرة.' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 41.',
      },
    ],
  },
  {
    id: 'compound-theory-4',
    title: 'السؤال النظري -4',
    questions: [
      {
        question: 'ما أثر سعة الاهتزاز والكتلة ومركز العطالة في دور النواس المركب؟',
        answer: [
          { type: 'text', text: 'في السعات الصغيرة لا يتعلق دور النواس المركب بسعة الاهتزاز.' },
          { type: 'text', text: 'في السعات الكبيرة تكون الحركة غير جيبية ويزداد الدور تقريبا وفق العلاقة:' },
          { type: 'equation', latex: 'T_0^{\\prime}\\approx T_0\\left(1+\\frac{\\theta_{\\max}^{2}}{16}\\right)' },
          { type: 'text', text: 'تحسب الكتلة الفعلية للجملة ومركز عطالتها d، وعزم عطالتها حول محور الدوران IΔ.' },
        ],
      },
    ],
  },
];
