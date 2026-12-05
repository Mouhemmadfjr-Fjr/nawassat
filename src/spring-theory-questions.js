export const springTheorySections = [
  {
    id: 'theory-1',
    title: 'السؤال النظري -1',
    questions: [
      {
        question: 'برهن في النواس المرن أن محصلة القوى المؤثرة في الجسم المعلق إلى النابض هي قوة إرجاع تتناسب شدتها طرداً مع المطال؟',
        answer: [
          { type: 'text', text: 'جملة المقارنة: خارجية. الجملة المدروسة: (جسم صلب — نابض).' },
          {
            type: 'state',
            title: 'حالة السكون',
            content: [
              { type: 'text', text: 'نعلق الجسم بنابض مرن مهمل الكتلة حلقاته متباعدة فيستطيل استطالة سكونية x₀، فيتوازن الجسم (يبقى ساكناً) في النقطة 0 (وضع التوازن) تحت تأثير القوتين السابقتين.' },
              { type: 'text', text: 'يؤثر في مركز عطالة الجسم قوة ثقل الجسم وقوة توتر النابض.' },
              {
                type: 'steps',
                steps: [
                  { step: '1', text: 'معادلة توازن الجسم الساكن', latex: '\\vec{w}+\\vec{F}_{s0}=\\vec{0}' },
                  { step: '2', text: "بالإسقاط على المحور xx' الموجه نحو الأسفل", latex: 'w-F_{s0}=0' },
                  { step: '3', text: 'قوة توتر النابض عند الاستطالة السكونية', latex: "F'_{s0}=F_{s0}=kx_0" },
                  { step: '4', text: 'بالتعويض في علاقة التوازن', latex: 'w=kx_0\\qquad(1)' },
                ],
              },
              { type: 'text', text: 'يؤثر على النابض قوة توتر النابض التي تسبب له الاستطالة السكونية x₀.' },
            ],
          },
          {
            type: 'state',
            title: 'حالة الحركة',
            content: [
              { type: 'text', text: 'نحرك (نزيح) الجسم شاقولياً نحو الأسفل بمقدار المطال x̅ ونتركه ليقوم بحركة اهتزازية إلى جانبي وضع التوازن.' },
              { type: 'text', text: 'يؤثر في مركز عطالة الجسم قوة ثقل الجسم وقوة توتر النابض. وتكون استطالة النابض (x₀ + x̅)، لذلك تكون قوة توتر النابض Fs = k(x₀ + x̅).' },
              { type: 'text', text: 'بما أن الجسم متحرك نطبق قانون نيوتن الثاني، ثم نسقط على محور xx\' الموجه نحو الأسفل.' },
              {
                type: 'steps',
                steps: [
                  { step: '1', text: 'قانون نيوتن الثاني', latex: '\\sum\\vec{F}=m\\vec{a}' },
                  { step: '2', text: 'بإدخال القوتين المؤثرتين في الجسم', latex: '\\vec{w}+\\vec{F}_s=m\\vec{a}' },
                  { step: '3', text: "بالإسقاط على المحور xx' نحو الأسفل", latex: 'w-F_s=m\\bar{a}\\qquad(**)' },
                  { step: '4', text: 'قوة توتر النابض عند الاستطالة (x₀ + x̅)', latex: "F'_s=F_s=k(x_0+\\bar{x})" },
                  { step: '5', text: 'بالتعويض عن قوة توتر النابض في العلاقة (**)', latex: 'w-k(x_0+\\bar{x})=m\\bar{a}' },
                  { step: '6', text: 'نعوض w = kx₀ من العلاقة (1)', latex: 'kx_0-k(x_0+\\bar{x})=m\\bar{a}' },
                  { step: '7', text: 'نشر القوس واختصار الحدين المتعاكسين', latex: 'kx_0-kx_0-k\\bar{x}=m\\bar{a}' },
                  { step: '8', text: 'يتبقى', latex: '-k\\bar{x}=m\\bar{a}' },
                  { step: '9', text: 'بما أن محصلة القوى تساوي m a', latex: '-k\\bar{x}=\\sum\\bar{F}=\\bar{F}' },
                  { step: '10', text: 'العلاقة النهائية لقوة الإرجاع', latex: '\\boxed{\\bar{F}=-k\\bar{x}}' },
                ],
              },
            ],
          },
          { type: 'text', text: 'إن محصلة القوى في مركز عطالة الجسم في كل لحظة هي قوة إرجاع تعيد الجسم إلى مركز الاهتزاز دائماً (0)، وتتناسب شدتها طرداً مع المطال وتعاكسه بالإشارة.' },
          {
            type: 'summary',
            boxes: [
              { title: 'حالة السكون', latex: 'w=kx_0' },
              { title: 'حالة الحركة', latex: '\\sum\\vec{F}=m\\vec{a}' },
              { title: 'التعويض', latex: 'kx_0-k(x_0+\\bar{x})' },
              { title: 'الاختصار', latex: '-k\\bar{x}=m\\bar{a}' },
              { title: 'قوة الإرجاع', latex: '\\bar{F}=-k\\bar{x}' },
            ],
          },
          { type: 'law', text: 'تطبيق: اكتب عناصر قوة الإرجاع' },
          { type: 'text', text: 'نقطة التأثير: مركز عطالة الجسم الصلب.' },
          { type: 'text', text: 'الحامل: القطعة المستقيمة التي يرسمها مركز العطالة.' },
          { type: 'text', text: 'الجهة: نحو مركز التوازن 0 دائماً.' },
          { type: 'equation', latex: 'F=\\left|-k\\bar{x}\\right|' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 7.',
      },
    ],
  },
  {
    id: 'theory-2',
    title: 'السؤال النظري -2',
    questions: [
      {
        question: 'انطلاقاً من العلاقة المعطاة، استنتج طبيعة الحركة في النواس المرن (الهزازة التوافقية البسيطة)، ومن ثم استنتج الدور الخاص.',
        questionLatex: '\\bar{F}=m\\bar{a}=-k\\bar{x}',
        answer: [
          { type: 'text', text: 'لكن التسارع هو المشتق الثاني للمطال بالنسبة إلى الزمن، ونعوض ذلك في العلاقة المعطاة.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'العلاقة المعطاة', latex: '\\bar{F}=m\\bar{a}=-k\\bar{x}' },
              { step: '2', text: 'لكن', latex: '\\bar{a}=\\frac{d^2\\bar{x}}{dt^2}' },
              { step: '3', text: 'بالتعويض نجد', latex: 'm\\frac{d^2\\bar{x}}{dt^2}=-k\\bar{x}' },
              { step: '4', text: 'نقسم على m', latex: '\\frac{d^2\\bar{x}}{dt^2}=-\\frac{k}{m}\\bar{x}\\qquad(1)' },
              { step: '5', text: 'وهي معادلة تفاضلية من المرتبة الثانية تقبل حلاً جيبياً من الشكل', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})' },
              { step: '6', text: 'نشتق مرة واحدة', latex: '\\bar{v}=\\frac{d\\bar{x}}{dt}=-\\omega_0X_{\\max}\\sin(\\omega_0t+\\bar{\\varphi})' },
              { step: '7', text: 'نشتق مرة ثانية', latex: '\\frac{d^2\\bar{x}}{dt^2}=-X_{\\max}\\omega_0^2\\cos(\\omega_0t+\\bar{\\varphi})' },
              { step: '8', text: 'بما أن العلاقة (2) هي المشتق الثاني لتابع المطال، إذن', latex: '\\frac{d^2\\bar{x}}{dt^2}=-\\omega_0^2\\bar{x}\\qquad(2)' },
              { step: '9', text: 'بمطابقة العلاقة (1) مع العلاقة (2) نجد', latex: '\\omega_0^2=\\frac{k}{m}' },
              { step: '10', text: 'النبض الخاص للاهتزاز', latex: '\\omega_0=\\sqrt{\\frac{k}{m}}' },
              { step: '11', text: 'طبيعة الحركة: جيبية انسحابية، والشرط محقق لأن m و k موجبان', latex: '\\omega_0=\\sqrt{\\frac{k}{m}}>0' },
              { step: '12', text: 'الشكل العام للتابع الزمني للمطال (الموضع)', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})' },
              { step: '13', text: 'استنتاج الدور', latex: '\\omega_0=\\frac{2\\pi}{T_0}\\quad\\Longrightarrow\\quad T_0=\\frac{2\\pi}{\\omega_0}' },
              { step: '14', text: 'نعوض قيمة النبض الخاص', latex: 'T_0=\\frac{2\\pi}{\\sqrt{k/m}}' },
              { step: '15', text: 'نضرب بمقلوب المقام فنحصل على الدور الخاص', latex: '\\boxed{T_0=2\\pi\\sqrt{\\frac{m}{k}}}' },
            ],
          },
          {
            type: 'summary',
            boxes: [
              { title: 'القوة', latex: '\\bar{F}=-k\\bar{x}' },
              { title: 'معادلة الحركة', latex: '\\bar{x}\'\'=-\\frac{k}{m}\\bar{x}' },
              { title: 'النبض الخاص', latex: '\\omega_0=\\sqrt{\\frac{k}{m}}' },
              { title: 'طبيعة الحركة', text: 'جيبية انسحابية' },
              { title: 'الدور الخاص', latex: 'T_0=2\\pi\\sqrt{\\frac{m}{k}}' },
            ],
          },
          { type: 'text', text: 'من هذه العلاقة نستنتج أن الدور الخاص لا يتعلق بسعة الاهتزاز Xₘₐₓ ولا بتسارع الجاذبية الأرضية g، ويتناسب طرداً مع الجذر التربيعي لكتلة الجسم المهتز m ويتناسب عكساً مع الجذر التربيعي لثابت صلابة النابض k.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 8–9.',
      },
    ],
  },
  {
    id: 'theory-3',
    title: 'السؤال النظري -3',
    questions: [
      {
        question: 'اكتب الشكل العام لتابع المطال موضحاً دلالات الرموز والواحدات الدولية. وفي شروط بدء مناسبة نفرض أن الجسم يبدأ عند المطال الأعظمي الموجب. استنتج الشكل المختزل لتابع المطال، ثم بيّن متى يكون المطال أعظمياً ومتى يكون معدوماً موضحاً بالرسم البياني لتابع المطال خلال دور واحد.',
        questionLatex: 't=0,\\qquad \\bar{x}(0)=+X_{\\max}',
        answer: [
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'الشكل العام لتابع المطال', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})' },
              { step: '2', text: 'المطال أو موضع الجسم في اللحظة t، ويقدر بالمتر', latex: '\\bar{x}\\;[\\mathrm{m}]' },
              { step: '3', text: 'سعة الحركة أو المطال الأعظمي، وتقدر بالمتر', latex: 'X_{\\max}\\;[\\mathrm{m}]' },
              { step: '4', text: 'النبض الخاص للحركة، ويقدر بـ rad·s⁻¹', latex: '\\omega_0\\;[\\mathrm{rad\\cdot s^{-1}}]' },
              { step: '5', text: 'طور الحركة في اللحظة t', latex: '\\omega_0t+\\bar{\\varphi}' },
              { step: '6', text: 'الطور الابتدائي عند اللحظة t = 0، ويقدر بالراديان', latex: '\\bar{\\varphi}\\;[\\mathrm{rad}]' },
              { step: '7', text: 'ثوابت الحركة', latex: 'X_{\\max},\\;\\omega_0,\\;\\bar{\\varphi}' },
              { step: '8', text: 'شرط البدء المعطى: الجسم في مطال أعظمي موجب عند t = 0', latex: 't=0,\\qquad \\bar{x}=+X_{\\max}' },
              { step: '9', text: 'نعوض شرط البدء في الشكل العام', latex: 'X_{\\max}=X_{\\max}\\cos\\bar{\\varphi}' },
              { step: '10', text: 'إذن', latex: '\\cos\\bar{\\varphi}=1\\quad\\Longrightarrow\\quad\\bar{\\varphi}=0' },
              { step: '11', text: 'الشكل المختزل لتابع المطال (أبسط شكل)', latex: '\\boxed{\\bar{x}=X_{\\max}\\cos(\\omega_0t)}' },
              { step: '12', text: 'بما أن النبض الخاص هو 2π مقسوماً على الدور الخاص، يصبح تابع المطال بدلالة الدور', latex: '\\omega_0=\\frac{2\\pi}{T_0}\\quad\\Longrightarrow\\quad\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}t\\right)' },
            ],
          },
          {
            type: 'workedCase',
            title: 'عند الزمن',
            titleLatex: 't=0',
            steps: [
              { step: '1', text: 'نعوض قيمة الزمن في تابع المطال بدلالة الدور', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot 0\\right)' },
              { step: '2', text: 'نبسط زاوية جيب التمام', latex: '\\bar{x}=X_{\\max}\\cos(0)' },
              { step: '3', text: 'قيمة جيب التمام تساوي واحداً، لذا يكون المطال أعظمياً موجباً', latex: '\\bar{x}=X_{\\max}(1)=+X_{\\max}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'عند الزمن',
            titleLatex: 't=\\frac{T_0}{2}',
            steps: [
              { step: '1', text: 'نعوض قيمة الزمن في تابع المطال بدلالة الدور', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot\\frac{T_0}{2}\\right)' },
              { step: '2', text: 'نختصر عامل الدور الخاص في البسط والمقام', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot\\frac{T_0}{2}\\right)=X_{\\max}\\cos(\\pi)' },
              { step: '3', text: 'قيمة جيب التمام تساوي سالب واحد، لذا يكون المطال أعظمياً سالباً', latex: '\\bar{x}=X_{\\max}(-1)=-X_{\\max}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'عند الزمن',
            titleLatex: 't=\\frac{3T_0}{2}',
            steps: [
              { step: '1', text: 'نعوض قيمة الزمن في تابع المطال بدلالة الدور', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot\\frac{3T_0}{2}\\right)' },
              { step: '2', text: 'نختصر عامل الدور الخاص في البسط والمقام', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot\\frac{3T_0}{2}\\right)=X_{\\max}\\cos(3\\pi)' },
              { step: '3', text: 'قيمة جيب التمام تساوي سالب واحد، لذا يكون المطال أعظمياً سالباً', latex: '\\bar{x}=X_{\\max}(-1)=-X_{\\max}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'عند الزمن',
            titleLatex: 't=\\frac{3T_0}{4}',
            steps: [
              { step: '1', text: 'نعوض قيمة الزمن في تابع المطال بدلالة الدور', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot\\frac{3T_0}{4}\\right)' },
              { step: '2', text: 'نختصر عامل الدور الخاص في البسط والمقام', latex: '\\bar{x}=X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}\\cdot\\frac{3T_0}{4}\\right)=X_{\\max}\\cos\\left(\\frac{3\\pi}{2}\\right)' },
              { step: '3', text: 'قيمة جيب التمام تساوي صفراً، لذا يكون الجسم عند مركز الاهتزاز', latex: '\\bar{x}=X_{\\max}(0)=0' },
            ],
          },
          {
            type: 'text',
            text: 'خلال دور واحد يبلغ المطال قيمتيه الطرفيتين، ويكون معدوماً عند مركز الاهتزاز.',
          },
          {
            type: 'plot',
            title: 'الرسم البياني لتابع المطال خلال دور واحد',
            points: [
              { fraction: 0, label: '0', position: 1 },
              { fraction: 0.25, labelNumerator: 'T₀', labelDenominator: '4', position: 0 },
              { fraction: 0.5, labelNumerator: 'T₀', labelDenominator: '2', position: -1 },
              { fraction: 0.75, labelNumerator: '3T₀', labelDenominator: '4', position: 0 },
              { fraction: 1, label: 'T₀', position: 1 },
            ],
          },
          {
            type: 'summary',
            boxes: [
              { title: 'الشكل العام', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})' },
              { title: 'شرط البدء', latex: '\\bar{x}(0)=+X_{\\max}' },
              { title: 'الطور الابتدائي', latex: '\\bar{\\varphi}=0' },
              { title: 'الشكل المختزل', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t)' },
              { title: 'عند الطرفين', latex: '\\bar{x}=\\pm X_{\\max}' },
              { title: 'عند المركز', latex: '\\bar{x}=0' },
            ],
          },
          { type: 'text', text: 'المطال أعظمي في الوضعين الطرفيين x = |±xₘₐₓ|، ومعدوم في مركز الاهتزاز (وضع التوازن) x = 0.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 9–10.',
      },
    ],
  },
  {
    id: 'theory-4',
    title: 'السؤال النظري -4',
    questions: [
      {
        question: 'انطلاقاً من الشكل لتابع المطال، استنتج تابع السرعة، وبيّن متى تكون السرعة أعظمية ومتى تكون معدومة، موضحاً بالرسم البياني لتابع السرعة خلال دور واحد.',
        questionLatex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t)',
        answer: [
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'تابع السرعة هو المشتق الأول لتابع المطال بالنسبة إلى الزمن', latex: '\\bar{v}=\\frac{d\\bar{x}}{dt}' },
              { step: '2', text: 'نعوض تابع المطال المعطى', latex: '\\bar{v}=\\frac{d}{dt}\\left[X_{\\max}\\cos(\\omega_0t)\\right]' },
              { step: '3', text: 'باشتقاق جيب التمام مع تطبيق قاعدة السلسلة', latex: '\\bar{v}=-\\omega_0X_{\\max}\\sin(\\omega_0t)' },
              { step: '4', text: 'وبما أن النبض الخاص يساوي 2π مقسوماً على الدور الخاص', latex: '\\bar{v}=-\\omega_0X_{\\max}\\sin\\left(\\frac{2\\pi}{T_0}t\\right)' },
              { step: '5', text: 'القيمة العظمى لمقدار السرعة', latex: 'v_{\\max}=\\omega_0X_{\\max}' },
              { step: '6', text: 'تكون السرعة عظمى عند المرور بوضع التوازن؛ إذ يكون جيب الطور ±1 والمطال صفراً', latex: '\\sin(\\omega_0t)=\\pm1\\;\\Longrightarrow\\;\\cos(\\omega_0t)=0\\;\\Longrightarrow\\;\\bar{x}=0\\;\\Longrightarrow\\;|\\bar{v}|=v_{\\max}' },
              { step: '7', text: 'تنعدم السرعة في الوضعين الطرفيين', latex: '\\bar{v}=0\\;\\Longrightarrow\\;\\sin(\\omega_0t)=0\\;\\Longrightarrow\\;\\cos(\\omega_0t)=\\pm1\\;\\Longrightarrow\\;\\bar{x}=\\pm X_{\\max}' },
              { step: '8', text: 'تحدد إشارة السرعة جهة الحركة: السرعة السالبة تعني الانتقال من الطرف الموجب إلى الطرف السالب، والموجبة تعني العكس.' },
            ],
          },
          {
            type: 'plot',
            title: 'الرسم البياني لتابع السرعة خلال دور واحد',
            points: [
              { fraction: 0, label: '0', position: 0 },
              { fraction: 0.25, labelNumerator: 'T₀', labelDenominator: '4', position: -1 },
              { fraction: 0.5, labelNumerator: 'T₀', labelDenominator: '2', position: 0 },
              { fraction: 0.75, labelNumerator: '3T₀', labelDenominator: '4', position: 1 },
              { fraction: 1, label: 'T₀', position: 0 },
            ],
            options: {
              title: 'تابع السرعة خلال دور واحد',
              ariaLabel: 'منحنى تابع السرعة خلال دور واحد، من الصفر إلى السرعة العظمى السالبة ثم الموجبة',
              yAxisLabel: 'v̅',
              yTicks: [
                { value: 1, label: '+vₘₐₓ' },
                { value: 0, label: '0' },
                { value: -1, label: '−vₘₐₓ' },
              ],
              curve: (fraction) => -Math.sin(2 * Math.PI * fraction),
            },
          },
          {
            type: 'summary',
            boxes: [
              { title: 'المطال', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t)' },
              { title: 'الاشتقاق', latex: '\\bar{v}=-\\omega_0X_{\\max}\\sin(\\omega_0t)' },
              { title: 'السرعة العظمى', latex: 'v_{\\max}=\\omega_0X_{\\max}' },
              { title: 'عند التوازن', latex: '\\bar{x}=0\\;\\Longrightarrow\\;|\\bar{v}|=v_{\\max}' },
              { title: 'عند الطرفين', latex: '\\bar{x}=\\pm X_{\\max}\\;\\Longrightarrow\\;\\bar{v}=0' },
            ],
          },
          { type: 'text', text: 'أي تكون السرعة عظمى (طويلة) عند المرور بوضع التوازن (0)، وتنعدم السرعة عند المرور في الوضعين الطرفيين (المطالين الأعظميين).' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 11.',
      },
    ],
  },
  {
    id: 'theory-5',
    title: 'السؤال النظري -5',
    questions: [
      {
        question: 'انطلاقاً من الشكل لتابع المطال، استنتج تابع التسارع، وبيّن متى يكون التسارع أعظمياً ومتى يكون معدوماً، موضحاً بالرسم البياني لتابع التسارع خلال دور واحد.',
        questionLatex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t)',
        answer: [
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'تابع التسارع هو المشتق الأول لتابع السرعة، أو المشتق الثاني لتابع المطال', latex: '\\bar{a}=\\frac{d\\bar{v}}{dt}=\\frac{d^2\\bar{x}}{dt^2}' },
              { step: '2', text: 'تابع السرعة المستنتج من السؤال السابق', latex: '\\bar{v}=-\\omega_0X_{\\max}\\sin(\\omega_0t)' },
              { step: '3', text: 'نشتق تابع السرعة بالنسبة إلى الزمن', latex: '\\bar{a}=-\\omega_0^2X_{\\max}\\cos(\\omega_0t)' },
              { step: '4', text: 'وباستعمال تابع المطال نجد أن التسارع يتناسب طرداً مع المطال ويعاكسه بالإشارة، وهو غير ثابت', latex: '\\bar{a}=-\\omega_0^2\\bar{x}' },
              { step: '5', text: 'القيمة العظمى لمقدار التسارع تكون عند الوضعين الطرفيين', latex: '\\bar{x}=\\pm X_{\\max}\\;\\Longrightarrow\\;a_{\\max}=\\omega_0^2X_{\\max}' },
              { step: '6', text: 'ينعدم التسارع عند المرور بوضع التوازن', latex: '\\bar{x}=0\\;\\Longrightarrow\\;\\bar{a}=0' },
              { step: '7', text: 'وبدلالة الدور الخاص', latex: '\\bar{a}=-\\left(\\frac{2\\pi}{T_0}\\right)^2X_{\\max}\\cos\\left(\\frac{2\\pi}{T_0}t\\right)' },
            ],
          },
          {
            type: 'plot',
            title: 'الرسم البياني لتابع التسارع خلال دور واحد',
            points: [
              { fraction: 0, label: '0', position: -1 },
              { fraction: 0.25, labelNumerator: 'T₀', labelDenominator: '4', position: 0 },
              { fraction: 0.5, labelNumerator: 'T₀', labelDenominator: '2', position: 1 },
              { fraction: 0.75, labelNumerator: '3T₀', labelDenominator: '4', position: 0 },
              { fraction: 1, label: 'T₀', position: -1 },
            ],
            options: {
              title: 'تابع التسارع خلال دور واحد',
              ariaLabel: 'منحنى تابع التسارع خلال دور واحد، يبدأ بالتسارع الأعظمي السالب ثم الموجب',
              yAxisLabel: 'a̅',
              yTicks: [
                { value: 1, label: '+aₘₐₓ' },
                { value: 0, label: '0' },
                { value: -1, label: '−aₘₐₓ' },
              ],
              curve: (fraction) => -Math.cos(2 * Math.PI * fraction),
            },
          },
          {
            type: 'summary',
            boxes: [
              { title: 'المطال', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t)' },
              { title: 'اشتقاق السرعة', latex: '\\bar{v}=-\\omega_0X_{\\max}\\sin(\\omega_0t)' },
              { title: 'التسارع', latex: '\\bar{a}=-\\omega_0^2X_{\\max}\\cos(\\omega_0t)' },
              { title: 'العلاقة بالمطال', latex: '\\bar{a}=-\\omega_0^2\\bar{x}' },
              { title: 'النتيجة', text: 'أعظمي عند الطرفين، ومعدوم عند التوازن' },
            ],
          },
          { type: 'text', text: 'نلاحظ: التسارع غير ثابت، وتتغير قيمته بتغيير المطال؛ والحركة متغيرة فقط. يتناسب التسارع طرداً مع المطال x̅ ويعاكسه بالإشارة ويتجه دوماً نحو مركز الاهتزاز.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 12–13.',
      },
    ],
  },
  {
    id: 'theory-6',
    title: 'السؤال النظري -6',
    questions: [
      {
        question: 'استنتج علاقة الطاقة الميكانيكية في الهزازة التوافقية البسيطة (النواس المرن)، وبيّن شكل الطاقة في كل من الوضعين الطرفيين ووضع التوازن وبالاقتراب والابتعاد عن كل منهما، موضحاً بالرسم البياني.',
        answer: [
          { type: 'text', text: 'الطاقة الميكانيكية الكلية هي مجموع الطاقة الحركية والطاقة الكامنة المرونية.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'مجموع طاقتي الحركة والطاقة الكامنة المرونية', latex: 'E_{\\mathrm{tot}}=E_k+E_p' },
              { step: '2', text: 'قانونا الطاقة الحركية والطاقة الكامنة المرونية', latex: 'E_k=\\frac12mv^2\\qquad E_p=\\frac12kx^2' },
              { step: '3', text: 'نعوض تابع المطال وتابع السرعة في مجموع الطاقتين', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})\\qquad\\bar{v}=-\\omega_0X_{\\max}\\sin(\\omega_0t+\\bar{\\varphi})' },
              { step: '4', text: 'تصبح الطاقة الميكانيكية', latex: 'E_{\\mathrm{tot}}=\\frac12m\\omega_0^2X_{\\max}^2\\sin^2(\\omega_0t+\\bar{\\varphi})+\\frac12kX_{\\max}^2\\cos^2(\\omega_0t+\\bar{\\varphi})' },
              { step: '5', text: 'نعلم أن ثابت صلابة النابض يساوي الكتلة مضروبة بمربع النبض الخاص', latex: 'k=m\\omega_0^2' },
              { step: '6', text: 'نعوض ونخرج العامل المشترك', latex: 'E_{\\mathrm{tot}}=\\frac12kX_{\\max}^2\\left[\\sin^2(\\omega_0t+\\bar{\\varphi})+\\cos^2(\\omega_0t+\\bar{\\varphi})\\right]' },
              { step: '7', text: 'باستخدام المتطابقة المثلثية، تكون الطاقة الميكانيكية ثابتة', latex: 'E_{\\mathrm{tot}}=\\frac12kX_{\\max}^2' },
            ],
          },
          { type: 'text', text: 'في الوضعين الطرفيين تنعدم السرعة، فتكون الطاقة كلها كامنة مرونية. وفي وضع التوازن يكون المطال صفراً، فتكون الطاقة كلها حركية. عند اقتراب الجسم من وضع التوازن تزداد طاقته الحركية وتتناقص طاقته الكامنة، وعند ابتعاده عن وضع التوازن يحدث العكس.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'في الوضعين الطرفيين', latex: 'x=\\pm X_{\\max},\\qquad v=0,\\qquad E_k=0,\\qquad E_p=E_{\\mathrm{tot}}' },
              { step: '2', text: 'في وضع التوازن', latex: 'x=0,\\qquad |v|=\\omega_0X_{\\max},\\qquad E_p=0,\\qquad E_k=E_{\\mathrm{tot}}' },
              { step: '3', text: 'عند الاقتراب من التوازن: تتحول الطاقة الكامنة إلى حركية', latex: '|x|\\downarrow\\;\\Longrightarrow\\;E_p\\downarrow,\\quad E_k\\uparrow' },
              { step: '4', text: 'عند الابتعاد عن التوازن: تتحول الطاقة الحركية إلى كامنة', latex: '|x|\\uparrow\\;\\Longrightarrow\\;E_p\\uparrow,\\quad E_k\\downarrow' },
            ],
          },
          {
            type: 'plot',
            title: 'تغير الطاقتين الحركية والكامنة والطاقة الميكانيكية خلال دور',
            points: [
              { fraction: 0, label: '0', position: 0 },
              { fraction: 0.25, labelNumerator: 'T₀', labelDenominator: '4', position: 0 },
              { fraction: 0.5, labelNumerator: 'T₀', labelDenominator: '2', position: 0 },
              { fraction: 0.75, labelNumerator: '3T₀', labelDenominator: '4', position: 0 },
              { fraction: 1, label: 'T₀', position: 0 },
            ],
            options: {
              title: 'الطاقات خلال دور واحد',
              ariaLabel: 'منحنى الطاقة الحركية والكامنة المرونية ومجموعهما الثابت خلال دور واحد',
              yAxisLabel: 'E',
              yMin: 0,
              yMax: 1,
              yTicks: [
                { value: 1, label: 'Eₜₒₜ' },
                { value: 0.5, label: 'Eₜₒₜ/2' },
                { value: 0, label: '0' },
              ],
              showGuides: false,
              showMarkers: false,
              series: [
                { label: 'كامنة مرونية', color: '#fbbf24', curve: (fraction) => Math.cos(2 * Math.PI * fraction) ** 2 },
                { label: 'حركية', color: '#38bdf8', curve: (fraction) => Math.sin(2 * Math.PI * fraction) ** 2 },
                { label: 'ميكانيكية كلية', color: '#f472b6', curve: () => 1 },
              ],
            },
          },
          {
            type: 'summary',
            boxes: [
              { title: 'مجموع الطاقتين', latex: 'E_{\\mathrm{tot}}=E_k+E_p' },
              { title: 'الطاقة الكلية', latex: 'E_{\\mathrm{tot}}=\\frac12kX_{\\max}^2' },
              { title: 'الطرفان', latex: 'E_k=0,\\quad E_p=E_{\\mathrm{tot}}' },
              { title: 'التوازن', latex: 'E_p=0,\\quad E_k=E_{\\mathrm{tot}}' },
              { title: 'التحول', text: 'تبادل مستمر بين الحركية والكامنة مع ثبات المجموع' },
            ],
          },
          { type: 'text', text: 'نلاحظ أن الطاقة الميكانيكية ثابتة وتتناسب طرداً مع مربع سعة الاهتزاز. ونلاحظ أنه يحدث أثناء الاهتزاز تبادل من كامنة إلى حركية وبالعكس مع بقاء الطاقة الميكانيكية بإهمال القوى المبددة للطاقة.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 13–14.',
      },
    ],
  },
  {
    id: 'theory-7',
    title: 'السؤال النظري -7',
    questions: [
      {
        question: 'أثبت صحة العلاقة بين سرعة الجسم ومطال حركته في الحركة التوافقية البسيطة.',
        questionLatex: 'v=\\omega_0\\sqrt{X_{\\max}^2-x^2}',
        answer: [
          { type: 'text', text: 'الطريقة الأولى: باستخدام انحفاظ الطاقة الميكانيكية.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'الطاقة الكلية هي مجموع الطاقة الحركية والكامنة المرونية', latex: 'E_{\\mathrm{tot}}=E_p+E_k' },
              { step: '2', text: 'نعزل الطاقة الحركية', latex: 'E_k=E_{\\mathrm{tot}}-E_p' },
              { step: '3', text: 'نعوض قانوني الطاقة الحركية والكامنة، والطاقة الكلية عند المطال الأعظمي', latex: '\\frac12mv^2=\\frac12kX_{\\max}^2-\\frac12kx^2' },
              { step: '4', text: 'نخرج العامل المشترك', latex: '\\frac12mv^2=\\frac12k\\left(X_{\\max}^2-x^2\\right)' },
              { step: '5', text: 'نختصر النصف ونقسم على الكتلة', latex: 'v^2=\\frac{k}{m}\\left(X_{\\max}^2-x^2\\right)' },
              { step: '6', text: 'بما أن مربع النبض الخاص يساوي k/m', latex: 'v^2=\\omega_0^2\\left(X_{\\max}^2-x^2\\right)' },
              { step: '7', text: 'نأخذ الجذر الموجب لأن v هنا مقدار السرعة', latex: '\\boxed{v=\\omega_0\\sqrt{X_{\\max}^2-x^2}}' },
            ],
          },
          { type: 'text', text: 'الطريقة الثانية: باستخدام تابعي المطال والسرعة والمتطابقة المثلثية.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'تابع المطال وتابع السرعة', latex: 'x=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})\\qquad v=-\\omega_0X_{\\max}\\sin(\\omega_0t+\\bar{\\varphi})' },
              { step: '2', text: 'نربع ونقسم على مربعي السعتين المناسبين', latex: '\\frac{x^2}{X_{\\max}^2}=\\cos^2(\\omega_0t+\\bar{\\varphi})\\qquad\\frac{v^2}{\\omega_0^2X_{\\max}^2}=\\sin^2(\\omega_0t+\\bar{\\varphi})' },
              { step: '3', text: 'نجمع الطرفين ونستخدم العلاقة بين مربعي الجيب وجيب التمام', latex: '\\frac{x^2}{X_{\\max}^2}+\\frac{v^2}{\\omega_0^2X_{\\max}^2}=1' },
              { step: '4', text: 'نوحد المقامات', latex: '\\frac{\\omega_0^2x^2+v^2}{\\omega_0^2X_{\\max}^2}=1' },
              { step: '5', text: 'نضرب بالمقام ثم نعزل مربع السرعة', latex: '\\omega_0^2x^2+v^2=\\omega_0^2X_{\\max}^2\\;\\Longrightarrow\\;v^2=\\omega_0^2(X_{\\max}^2-x^2)' },
              { step: '6', text: 'نأخذ الجذر الموجب لمقدار السرعة', latex: '\\boxed{v=\\omega_0\\sqrt{X_{\\max}^2-x^2}}' },
            ],
          },
          {
            type: 'summary',
            boxes: [
              { title: 'انحفاظ الطاقة', latex: 'E_k=E_{\\mathrm{tot}}-E_p' },
              { title: 'قبل الجذر', latex: 'v^2=\\omega_0^2(X_{\\max}^2-x^2)' },
              { title: 'العلاقة', latex: 'v=\\omega_0\\sqrt{X_{\\max}^2-x^2}' },
              { title: 'الطريقة الثانية', latex: '\\sin^2\\theta+\\cos^2\\theta=1' },
              { title: 'النتيجة', text: 'العلاقة نفسها من انحفاظ الطاقة ومن التوابع الجيبية' },
            ],
          },
          { type: 'text', text: 'العلاقة الذهبية: v = ω₀√(Xₘₐₓ² - x²). من هذه العلاقة نستطيع حساب سرعة حركة جسم عُلِم مطاله x̅.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 15.',
      },
    ],
  },
  {
    id: 'theory-8',
    title: 'السؤال النظري -8',
    questions: [
      {
        question: 'نابض مرن مهمل الكتلة حلقاته متباعدة، ثابت صلابته $k$، مثبت من أحد طرفيه ويربط بطرفه الآخر جسماً صلباً كتلته $m$ يمكنه التحرك على سطح أفقي أملس، كما في الشكل المجاور.',
        questionContinuation: 'نشد الجسم مسافة أفقية مناسبة ونتركه دون سرعة ابتدائية. المطلوب: أ) ادرس حركة الجسم واستنتج تابع المطال الزمني. ب) استنتج الطاقة الحركية بدلالة سعة الاهتزاز في الموضعين $A$ و$B$، ثم استنتج العلاقة بين الطاقتين.',
        questionDiagram: 'spring-theory-8',
        questionLatex: 'k,\\;m\\qquad x_A=-\\frac{X_{\\max}}{2},\\quad x_B=+\\frac{X_{\\max}}{\\sqrt{2}}',
        answer: [
          { type: 'text', text: 'أ — دراسة الحركة واستنتاج تابع المطال الزمني.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'القوى المؤثرة في الجسم هي ثقل الجسم ورد فعل السطح وتوتر النابض', latex: '\\vec{W}+\\vec{R}+\\vec{F}_s=m\\vec{a}' },
              { step: '2', text: 'بالإسقاط على المحور الأفقي الموجه كما في الشكل', latex: '-F_s=m\\bar{a}\\qquad(*)' },
              { step: '3', text: 'قوة توتر النابض تتناسب مع استطالة النابض', latex: 'F_s=k\\bar{x}' },
              { step: '4', text: 'بالتعويض في العلاقة (*)', latex: '-k\\bar{x}=m\\bar{a}' },
              { step: '5', text: 'الحركة مستقيمة، لذلك التسارع الكلي مماسي ويساوي المشتق الثاني للمطال', latex: '\\bar{a}=\\frac{d^2\\bar{x}}{dt^2}' },
              { step: '6', text: 'نحصل على المعادلة التفاضلية للحركة', latex: '\\frac{d^2\\bar{x}}{dt^2}=-\\frac{k}{m}\\bar{x}\\qquad(1)' },
              { step: '7', text: 'المعادلة التفاضلية تقبل حلاً جيبياً من الشكل', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})' },
              { step: '8', text: 'نشتق مرة أولى لإيجاد السرعة', latex: '\\bar{v}=-\\omega_0X_{\\max}\\sin(\\omega_0t+\\bar{\\varphi})' },
              { step: '9', text: 'نشتق مرة ثانية للتحقق من التسارع', latex: '\\bar{a}=-\\omega_0^2X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})=-\\omega_0^2\\bar{x}\\qquad(2)' },
              { step: '10', text: 'بمطابقة العلاقة (1) مع العلاقة (2)', latex: '\\omega_0^2=\\frac{k}{m}' },
              { step: '11', text: 'النبض الخاص موجب لأن الكتلة وثابت الصلابة موجبان', latex: '\\omega_0=\\sqrt{\\frac{k}{m}}>0' },
              { step: '12', text: 'إذن حركة الجسم جيبية انسحابية، وتابع المطال الزمني هو', latex: '\\boxed{\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\bar{\\varphi})}' },
            ],
          },
          { type: 'text', text: 'ب — حساب الطاقة الحركية في الموضعين.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'من انحفاظ الطاقة الميكانيكية', latex: 'E_{\\mathrm{tot}}=E_p+E_k\\;\\Longrightarrow\\;E_k=E_{\\mathrm{tot}}-E_p' },
              { step: '2', text: 'وبما أن الطاقة الكلية تساوي الطاقة الكامنة عند المطال الأعظمي', latex: 'E_k=\\frac12kX_{\\max}^2-\\frac12kx^2=\\frac12k(X_{\\max}^2-x^2)' },
              { step: '3', text: 'في الموضع A', latex: 'E_{kA}=\\frac12k\\left(X_{\\max}^2-\\frac{X_{\\max}^2}{4}\\right)=\\frac38kX_{\\max}^2=\\frac34E_{\\mathrm{tot}}' },
              { step: '4', text: 'في الموضع B', latex: 'E_{kB}=\\frac12k\\left(X_{\\max}^2-\\frac{X_{\\max}^2}{2}\\right)=\\frac14kX_{\\max}^2=\\frac12E_{\\mathrm{tot}}' },
              { step: '5', text: 'في الموضع B تتساوى الطاقتان الحركية والكامنة', latex: 'E_{kB}=E_{pB}=\\frac12E_{\\mathrm{tot}}\\qquad\\bar{x}_B=+\\frac{X_{\\max}}{\\sqrt2}' },
            ],
          },
          { type: 'text', text: 'النتيجة: تتناقص الطاقة الحركية بازدياد مقدار المطال، وتزداد الطاقة الكامنة المرونية.' },
          {
            type: 'summary',
            boxes: [
              { title: 'معادلة الحركة', latex: '\\bar{x}\\prime\\prime=-\\frac{k}{m}\\bar{x}' },
              { title: 'الطبيعة', text: 'حركة جيبية انسحابية' },
              { title: 'الطاقة الحركية', latex: 'E_k=\\frac12k(X_{\\max}^2-x^2)' },
              { title: 'الموضع A', latex: 'E_{kA}=\\frac34E_{\\mathrm{tot}}' },
              { title: 'الموضع B', latex: 'E_{kB}=E_{pB}=\\frac12E_{\\mathrm{tot}}' },
            ],
          },
          { type: 'text', text: 'أي أن المطال الذي تتساوى عنده الطاقتان الكامنة المرونية والحركية هو x̅B = +Xₘₐₓ/√2. النتيجة: تنقص الطاقة الحركية للجسم بازدياد مطاله، وبالتالي تزداد طاقته الكامنة.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 16.',
      },
    ],
  },
  {
    id: 'theory-9',
    title: 'السؤال النظري -9',
    questions: [
      {
        questionDiagram: 'spring-theory-9',
        question: 'جسم معلق بنابض مرن شاقولي حلقاته متباعدة ويهتز بدوره الخاص. ما نوع حركة الجسم بعد انفصاله عن النابض في كل من الموضعين الآتيين، ولماذا؟ أ — مركز الاهتزاز وهو يتحرك بالاتجاه السالب. ب — المطال الأعظمي الموجب.',
        answer: [
          { type: 'text', text: 'لحظة انفصال الجسم عن النابض يخضع لقوة ثقله فقط؛ لذلك يكون تسارعه ثابتاً وموجهاً نحو الأسفل.' },
          {
            type: 'steps',
            steps: [
              { step: '1', text: 'القوة الوحيدة المؤثرة بعد الانفصال هي قوة الثقل', latex: '\\sum\\vec{F}=\\vec{W}=m\\vec{g}' },
              { step: '2', text: 'بتطبيق قانون نيوتن الثاني', latex: '\\sum\\vec{F}=m\\vec{a}\\;\\Longrightarrow\\;m\\vec{g}=m\\vec{a}' },
              { step: '3', text: 'إذن تسارع الجسم ثابت ويساوي تسارع الجاذبية الأرضية، واتجاهه نحو الأسفل', latex: '\\vec{a}=\\vec{g}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'أ — الانفصال في مركز الاهتزاز مع الحركة بالاتجاه السالب',
            steps: [
              { step: '1', text: 'تكون سرعة الجسم أعظمية عند مروره بمركز الاهتزاز', latex: '|v_0|=v_{\\max}' },
              { step: '2', text: 'الاتجاه السالب هنا نحو الأعلى، لذا ينفصل الجسم بسرعة ابتدائية صاعدة', latex: 'v_0<0' },
              { step: '3', text: 'يتحرك الجسم حركة مستقيمة متغيرة بانتظام: يتباطأ أثناء الصعود ثم يهبط متسارعاً بانتظام تحت تأثير ثقله', latex: '\\vec{a}=\\vec{g}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'ب — الانفصال عند المطال الأعظمي الموجب',
            steps: [
              { step: '1', text: 'تنعدم سرعة الجسم عند المطال الأعظمي', latex: 'v_0=0' },
              { step: '2', text: 'بعد الانفصال لا تؤثر فيه إلا قوة الثقل، فيسقط سقوطاً حراً من السكون', latex: '\\sum\\vec{F}=m\\vec{g}\\qquad\\vec{a}=\\vec{g}' },
            ],
          },
          {
            type: 'summary',
            boxes: [
              { title: 'بعد الانفصال', latex: '\\sum\\vec{F}=m\\vec{g}' },
              { title: 'التسارع', latex: '\\vec{a}=\\vec{g}' },
              { title: 'مركز الاهتزاز', text: 'سرعة ابتدائية صاعدة؛ صعود ثم هبوط' },
              { title: 'المطال الأعظمي', latex: 'v_0=0' },
              { title: 'نوع الحركة', text: 'سقوط حر من السكون عند المطال الأعظمي' },
            ],
          },
          { type: 'text', text: 'لحظة انفصال الجسم يخضع لقوة ثقله فقط. في مركز الاهتزاز تكون سرعته الابتدائية عظمى، ويُقذف نحو الأعلى؛ الحركة مستقيمة متغيرة بانتظام، طورها الأول صعود متباطئاً بانتظام، وطورها الثاني هبوط متسارعاً بانتظام. في المطال الأعظمي الموجب تنعدم سرعة الجسم، فتكون سرعته الابتدائية معدومة ويسقط سقوطاً حراً.' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 17.',
      },
    ],
  },
];
