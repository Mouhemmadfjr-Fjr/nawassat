export const simpleTheorySections = [
  {
    id: 'simple-theory-1',
    title: 'السؤال النظري -1',
    questions: [
      {
        question: 'عرّف النواس الثقلي البسيط نظرياً وعملياً، ثم ادرس حركته واستنتج طبيعتها وعلاقة دوره الخاص في حالة السعات الصغيرة.',
        questionLatex: '\\ddot{\\theta}=-\\frac{g}{L}\\sin\\theta',
        answer: [
          { type: 'text', text: 'نظرياً: نقطة مادية تهتز بفعل ثقلها على بعد ثابت L من محور أفقي ثابت. عملياً: كرة صغيرة كثيفة معلقة بخيط خفيف مهمل الكتلة، غير قابل للتمدد، وطوله كبير بالنسبة إلى نصف قطر الكرة.' },
          { type: 'text', text: 'نهمل مقاومة الهواء. تؤثر في الكرة قوة الثقل وشد الخيط، ولا يملك الشد مركبة مماسية؛ لذلك نطبق قانون نيوتن الثاني على المماس للمسار.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'الإسقاط المماسي لقانون نيوتن الثاني، حيث aₜ = Lθ̈', latex: '-mg\\sin\\theta=mL\\ddot{\\theta}\\quad\\Longrightarrow\\quad\\ddot{\\theta}=-\\frac{g}{L}\\sin\\theta' },
              { step: '2', text: 'للسعات الصغيرة θmax ≤ 14° ≈ 0.24 rad نستخدم sinθ ≈ θ', latex: '\\ddot{\\theta}=-\\frac{g}{L}\\theta=-\\omega_0^2\\theta' },
              { step: '3', text: 'بالمطابقة مع معادلة الحركة التوافقية نجد النبض الخاص', latex: '\\omega_0^2=\\frac{g}{L}\\quad\\Longrightarrow\\quad\\omega_0=\\sqrt{\\frac{g}{L}}' },
              { step: '4', text: 'تكون الحركة جيبية دورانية، ودورها الخاص', latex: '\\boxed{T_0=\\frac{2\\pi}{\\omega_0}=2\\pi\\sqrt{\\frac{L}{g}}}' },
            ],
          },
          { type: 'text', text: 'لا يعتمد الدور الخاص على كتلة الكرة، ولا على سعة الاهتزاز ما دام شرط الزاوية الصغيرة متحققاً.' },
        ],
      },
    ],
  },
  {
    id: 'simple-theory-2',
    title: 'السؤال النظري -2',
    questions: [
      {
        question: 'انطلاقاً من العلاقة العامة للدور الخاص للنواس الثقلي المركب في حالة السعات الصغيرة، استنتج علاقة الدور الخاص للنواس البسيط.',
        questionLatex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}',
        answer: [
          { type: 'text', text: 'للنواس الثقلي البسيط تكون الكرة كتلة نقطية تقريبًا؛ يكون بعد مركز العطالة عن محور التعليق d = L وعزم العطالة بالنسبة إلى المحور I_{Δ/كتلة} = mL².' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'نعوض عن IΔ وd في العلاقة العامة للدور', latex: 'T_0=2\\pi\\sqrt{\\frac{mL^2}{mgL}}' },
              { step: '2', text: 'نختصر m وL فنحصل على علاقة دور النواس البسيط', latex: '\\boxed{T_0=2\\pi\\sqrt{\\frac{L}{g}}}' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'simple-theory-3',
    title: 'السؤال النظري -3',
    questions: [
      {
        question: 'استنتج العلاقة المحددة لسرعة كرة النواس البسيط عند زاوية $\\theta$ إذا تُركت من موضع توازنها الشاقولي بزاوية $\\theta_{\\max}$ دون سرعة ابتدائية، ثم استنتج شد الخيط عند الزاوية $\\theta$ وعند المرور بالشاقول.',
        questionDiagram: 'simple-pendulum-theory-3',
        answer: [
          { type: 'text', text: 'نأخذ موضع التحرير عند الزاوية θmax والموضع العام عند الزاوية θ. تؤثر في الكرة قوتا الثقل وشد الخيط.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'نرمز لموضع التحرير بالحالة (1)، وللموضع عند الزاوية θ بالحالة (2)', latex: '\\theta_1=\\theta_{max},\\quad v_1=0,\\qquad \\theta_2=\\theta,\\quad v_2=v' },
              { step: '2', text: 'من الشكل، فرق الارتفاع بين موضعي الكرة', latex: 'h=L\\cos\\theta-L\\cos\\theta_{max}=L(\\cos\\theta-\\cos\\theta_{max})' },
              { step: '3', text: 'شغل الشد معدوم لأنه عمودي على الحركة اللحظية، وشغل الثقل يساوي mgh', latex: 'W_T=0,\\qquad W_W=mgh' },
              { step: '4', text: 'نطبق مبرهنة الطاقة الحركية بين الحالتين', latex: '\\Delta E_k=E_{k2}-E_{k1}=W_W+W_T' },
              { step: '5', text: 'نعوض عن السرعة الابتدائية وفرق الارتفاع، ثم نستخرج مربع السرعة', latex: '\\frac12mv^2=mgL(\\cos\\theta-\\cos\\theta_{max})\\quad\\Longrightarrow\\quad v^2=2gL(\\cos\\theta-\\cos\\theta_{max})' },
              { step: '6', text: 'مقدار سرعة الكرة عند الزاوية θ', latex: '\\boxed{v=\\sqrt{2gL(\\cos\\theta-\\cos\\theta_{max})}}' },
              { step: '7', text: 'عند المرور بالشاقول تكون θ=0، وبالتالي cosθ=1', latex: '\\boxed{v_{\\theta=0}=\\sqrt{2gL(1-\\cos\\theta_{max})}}' },
            ],
          },
          { type: 'text', text: 'ثانياً: لإيجاد شد الخيط عند الزاوية θ، نطبق القانون الثاني لنيوتن على المحور الشعاعي الموجه نحو نقطة التعليق.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'الإسقاط الشعاعي لقانون نيوتن الثاني', latex: 'T-mg\\cos\\theta=ma_c' },
              { step: '2', text: 'التسارع الناظمي للكرة', latex: 'a_c=\\frac{v^2}{L}\\quad\\Longrightarrow\\quad T=mg\\cos\\theta+m\\frac{v^2}{L}' },
              { step: '3', text: 'نعوض عن v² بالعلاقة المستنتجة من مبرهنة الطاقة', latex: 'T=mg\\cos\\theta+2mg(\\cos\\theta-\\cos\\theta_{max})' },
              { step: '4', text: 'نجمع الحدود المتشابهة فنحصل على شد الخيط عند أي زاوية θ', latex: '\\boxed{T=mg(3\\cos\\theta-2\\cos\\theta_{max})}' },
              { step: '5', text: 'عند المرور بالشاقول، θ=0 وcosθ=1', latex: '\\boxed{T_{\\theta=0}=mg(3-2\\cos\\theta_{max})}' },
            ],
          },
          { type: 'text', text: 'عند موضع التحرير θ=θmax تكون السرعة معدومة، كما تقتضي شروط المسألة.' },
        ],
      },
    ],
  },
];

export const simpleProblemSections = [
  {
    title: 'مسائل النواس الثقلي البسيط',
    questions: [
      {
        title: 'المسألة الأولى',
        sourceTitle: 'المسألة (درس النواس الثقلي البسيط)',
        statement: 'كرة كتلتها 100 g معلقة بخيط خفيف غير قابل للتمدد طوله 40 cm. تُترك من السكون عند زاوية θmax، وتبلغ سرعتها 2 m/s عند مرورها بالشاقول. خذ g = 10 m/s².',
        statementLatex: 'm=0.1\\,\\mathrm{kg},\\qquad L=0.40\\,\\mathrm{m},\\qquad v_{\\theta=0}=2\\,\\mathrm{m\\,s^{-1}},\\qquad g=10\\,\\mathrm{m\\,s^{-2}}',
        requirements: [
          'أوجد سعة النواس الزاوية θmax.',
          'استنتج علاقة شد الخيط عند المرور بالشاقول.',
          'احسب شد الخيط عند المرور بالشاقول.',
        ],
        answer: [
          {
            type: 'data',
            latex: '\\begin{aligned}m&=0.1\\,\\mathrm{kg},\\qquad L&=0.40\\,\\mathrm{m}\\\\v&=2\\,\\mathrm{m\\,s^{-1}},\\qquad g&=10\\,\\mathrm{m\\,s^{-2}}\\end{aligned}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — سعة النواس الزاوية',
            steps: [
              { step: '1', text: 'نطبق انحفاظ الطاقة بين موضع التحرير والمرور بالشاقول', latex: 'mgL(1-\\cos\\theta_{max})=\\frac12mv^2' },
              { step: '2', text: 'نختصر الكتلة ونستخرج جيب التمام', latex: '\\cos\\theta_{max}=1-\\frac{v^2}{2gL}' },
              { step: '3', text: 'بالتعويض بقيم السرعة وطول الخيط والجاذبية', latex: '\\cos\\theta_{max}=1-\\frac{2^2}{2\\times10\\times0.40}=\\frac12' },
              { step: '4', text: 'السعة الزاوية الموافقة', latex: '\\boxed{\\theta_{max}=\\frac{\\pi}{3}\\,\\mathrm{rad}=60^\\circ}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — علاقة شد الخيط عند الشاقول',
            steps: [
              { step: '1', text: 'عند المرور بالشاقول يكون إسقاط قانون نيوتن على حامل الخيط', latex: 'T-mg=m\\frac{v^2}{L}' },
              { step: '2', text: 'إذن الشد بدلالة السرعة وطول الخيط', latex: 'T=m\\left(g+\\frac{v^2}{L}\\right)' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — قيمة شد الخيط عند الشاقول',
            steps: [
              { step: '1', text: 'نعوض السرعة المعطاة والطول والكتلة في علاقة الشد', latex: 'T=0.1\\left(10+\\frac{2^2}{0.40}\\right)=\\boxed{2\\,\\mathrm{N}}' },
            ],
          },
        ],
      },
      {
        title: 'المسألة الشاملة الثالثة — النواس الثقلي البسيط',
        sourceTitle: 'المسألة رقم 3 — الفقرة D',
        statement: 'كرة صغيرة كتلتها 100 g معلقة بخيط خفيف طوله L = 1 m. نزيحها عن وضع التوازن الشاقولي إلى الزاوية θmax = 60° ثم نتركها دون سرعة ابتدائية. خذ g = 10 m·s⁻² وπ² = 10.',
        statementLatex: 'm=0.1\\,\\mathrm{kg},\\qquad L=1\\,\\mathrm{m},\\qquad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad},\\qquad g=10\\,\\mathrm{m\\,s^{-2}},\\qquad \\pi^2=10',
        requirements: [
          'احسب دور النواس للسعات الصغيرة.',
          'صحح الدور للسعة الكبيرة المعطاة.',
          'استنتج علاقة سرعة الكرة عند مرورها بالشاقول.',
          'احسب سرعة الكرة عند مرورها بالشاقول.',
          'استنتج علاقة شد الخيط عند المرور بالشاقول.',
          'احسب شد الخيط عند المرور بالشاقول.',
        ],
        answer: [
          {
            type: 'data',
            latex: 'm=0.1\\,\\mathrm{kg},\\qquad L=1\\,\\mathrm{m},\\qquad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad},\\qquad g=10\\,\\mathrm{m\\,s^{-2}}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — الدور للسعات الصغيرة',
            steps: [
              { step: '1', text: 'الدور الخاص في تقريب الزاوية الصغيرة', latex: 'T_0=2\\pi\\sqrt{\\frac{L}{g}}=2\\pi\\sqrt{\\frac1{10}}\\approx2\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تصحيح الدور للسعة الكبيرة',
            steps: [
              { step: '1', text: 'نصحح الدور لأن السعة الزاوية كبيرة', latex: 'T_0^{\\prime}=T_0\\left(1+\\frac{\\theta_{\\max}^2}{16}\\right)=2\\left(1+\\frac{\\pi^2}{144}\\right)=\\boxed{\\frac{154}{72}\\,\\mathrm{s}\\approx2.14\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — علاقة سرعة الكرة عند الشاقول',
            steps: [
              { step: '1', text: 'نطبق انحفاظ الطاقة بين موضع التحرير والموضع الشاقولي', latex: '\\begin{aligned}mgL(1-\\cos\\theta_{\\max})&=\\frac12mv^2\\\\&\\Rightarrow\\quad v=\\sqrt{2gL(1-\\cos\\theta_{\\max})}\\end{aligned}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — سرعة الكرة عند الشاقول',
            steps: [
              { step: '1', text: 'نعوض الزاوية وطول الخيط وحقل الجاذبية في علاقة السرعة', latex: 'v=\\sqrt{2(10)(1)\\left(1-\\frac12\\right)}=\\boxed{\\pi\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — علاقة شد الخيط عند الشاقول',
            steps: [
              { step: '1', text: 'الإسقاط الشعاعي لقانون نيوتن عند أدنى نقطة', latex: 'T-mg=m\\frac{v^2}{L}\\quad\\Rightarrow\\quad T=m\\left(g+\\frac{v^2}{L}\\right)' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 6 — شد الخيط عند الشاقول',
            steps: [
              { step: '1', text: 'نعوض v²=π²=10 في علاقة الشد', latex: 'T=0.1\\left(10+\\frac{10}{1}\\right)=\\boxed{2\\,\\mathrm{N}}' },
            ],
          },
        ],
      },
      {
        title: 'المسألة الشاملة الرابعة — الارتفاع والسعة الزاوية',
        sourceTitle: 'المسألة رقم 4 — النواس الثقلي البسيط',
        statement: 'نرفع كرة النواس الثقلي البسيط مسافة شاقولية h = 1 m عن أدنى نقطة في مسارها، ثم نتركها من السكون. طول الخيط L = 1 m وg = 10 m·s⁻².',
        statementLatex: 'h=1\\,\\mathrm{m},\\qquad L=1\\,\\mathrm{m},\\qquad g=10\\,\\mathrm{m\\,s^{-2}}',
        requirements: [
          'استنتج علاقة سرعة الكرة عند مرورها بالشاقول.',
          'احسب سرعة الكرة عند مرورها بالشاقول.',
          'احسب السعة الزاوية للنواس.',
        ],
        answer: [
          {
            type: 'data',
            latex: 'h=1\\,\\mathrm{m},\\qquad L=1\\,\\mathrm{m},\\qquad g=10\\,\\mathrm{m\\,s^{-2}}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — علاقة السرعة عند الشاقول',
            steps: [
              { step: '1', text: 'نطبق انحفاظ الطاقة بين موضع التحرير وأدنى نقطة', latex: 'mgh=\\frac12mv^2\\quad\\Rightarrow\\quad v=\\sqrt{2gh}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — سرعة الكرة عند الشاقول',
            steps: [
              { step: '1', text: 'نعوض الارتفاع وحقل الجاذبية في العلاقة المستنتجة', latex: '\\boxed{v=\\sqrt{2(10)(1)}=2\\sqrt5\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — السعة الزاوية',
            steps: [
              { step: '1', text: 'الارتفاع عن أدنى نقطة يساوي L(1−cos θmax)', latex: 'h=L(1-\\cos\\theta_{\\max})' },
              { step: '2', text: 'نعوض h=L=1 m', latex: '1=1(1-\\cos\\theta_{\\max})\\quad\\Rightarrow\\quad\\cos\\theta_{\\max}=0\\quad\\Rightarrow\\quad\\boxed{\\theta_{\\max}=\\frac{\\pi}{2}\\,\\mathrm{rad}}' },
            ],
          },
        ],
      },
    ],
  },
];
