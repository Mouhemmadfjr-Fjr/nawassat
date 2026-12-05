export const torsionTheorySections = [
  {
    id: 'torsion-theory-definition',
    title: 'تعريف النواس',
    questions: [
      {
        question: 'عرّف نواس الفتل.',
        answer: [
          {
            type: 'text',
            text: 'هو عبارة عن ساق (أو قرص متجانس) معلّقة من مركزها بسلك فتل، تهتز أفقياً حول محور شاقولي عند إزاحتها بزاوية θ عن وضع التوازن الأفقي.',
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 28.',
      },
    ],
  },
  {
    id: 'torsion-theory-10',
    title: 'السؤال النظري 1',
    questions: [
      {
        question: 'برهن في نواس الفتل أن العزم الحاصل هو عزم إرجاع.',
        answer: [
          {
            type: 'state',
            title: 'الجملة المدروسة',
            tone: 'study',
            content: [
              { type: 'text', text: 'الساق (أو القرص) المعلّق بسلك الفتل.' },
            ],
          },
          {
            type: 'state',
            title: 'جملة المقارنة',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'نطبق العلاقة الأساسية في التحريك الدوراني حول محور ثابت Δ:' },
              { type: 'equation', latex: '\\sum\\vec{\\Gamma}_\\Delta=I_\\Delta\\vec{\\alpha}' },
            ],
          },
          {
            type: 'state',
            title: 'القوى والعزوم المؤثرة',
            tone: 'forces',
            content: [
              { type: 'text', text: 'ثقل الساق (أو القرص) w⃗، وتوتر سلك التعليق T⃗، وعزم مزدوجة الفتل بالنسبة إلى محور الدوران Δ.' },
              { type: 'text', text: 'عزما الثقل وتوتر السلك معدومان لأن حاملي القوتين منطبقان على محور الدوران Δ، أما عزم مزدوجة الفتل فيعاكس الإزاحة الزاوية:' },
              { type: 'equation', latex: '\\vec{\\Gamma}_{\\vec{w}/\\Delta}=0,\\qquad \\vec{\\Gamma}_{\\vec{T}/\\Delta}=0,\\qquad \\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}' },
            ],
          },
          {
            type: 'state',
            title: 'البرهان',
            tone: 'proof',
            content: [
              {
                type: 'steps',
                steps: [
                  { step: '1', text: 'نعوض عزوم القوى المؤثرة في جملة المقارنة', latex: '\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}+\\vec{\\Gamma}_{\\vec{T}/\\Delta}+\\vec{\\Gamma}_{\\vec{w}/\\Delta}=I_\\Delta\\vec{\\alpha}' },
                  { step: '2', text: 'بما أن عزمي الثقل والتوتر معدومان', latex: '-k\\bar{\\theta}+0+0=I_\\Delta\\vec{\\alpha}\\quad\\Longrightarrow\\quad\\sum\\vec{\\Gamma}_\\Delta=\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}' },
                  { step: '3', text: 'إذن المجموع الجبري للعزوم هو عزم مزدوجة الفتل، وهو يعاكس الإزاحة ويعيد النواس إلى التوازن؛ لذلك هو عزم إرجاع', latex: '\\boxed{\\sum\\vec{\\Gamma}_\\Delta=\\vec{\\Gamma}_{\\vec{\\eta}/\\Delta}=-k\\bar{\\theta}}' },
                ],
              },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 — PDF ص28 (الصفحة المطبوعة 27).',
      },
    ],
  },
  {
    id: 'torsion-theory-11',
    title: 'السؤال النظري 2',
    questions: [
      {
        question: 'انطلاقاً من العلاقة $-k\\bar{\\theta}=I_\\Delta\\bar{\\alpha}$ استنتج طبيعة الحركة في نواس الفتل، ومن ثم استنتج دوره الخاص (دورة 2014-2017 الأولى).',
        questionLatex: '-k\\bar{\\theta}=I_\\Delta\\bar{\\alpha}',
        answer: [
          {
            type: 'state',
            title: 'المعادلة التفاضلية للحركة',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'التسارع الزاوي هو المشتقة الثانية لتابع المطال الزاوي بالنسبة إلى الزمن:' },
              { type: 'equation', latex: '\\bar{\\alpha}=\\ddot{\\bar{\\theta}}' },
              { type: 'steps', steps: [
                { step: '1', text: 'نعوض عن التسارع الزاوي في العلاقة المعطاة', latex: '-k\\bar{\\theta}=I_\\Delta\\ddot{\\bar{\\theta}}' },
                { step: '2', text: 'نرتب المعادلة فنحصل على المعادلة التفاضلية (1)', latex: '(\\bar{\\theta})\'\'=-\\frac{k}{I_\\Delta}\\bar{\\theta}\\qquad(1)' },
              ] },
            ],
          },
          {
            type: 'state',
            title: 'الحل الجيبي والتحقق منه',
            tone: 'study',
            content: [
              { type: 'text', text: 'المعادلة التفاضلية من المرتبة الثانية تقبل حلاً جيبياً من الشكل:' },
              { type: 'equation', latex: '\\bar{\\theta}=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
              { type: 'text', text: 'نشتق تابع المطال مرتين بالنسبة إلى الزمن للتحقق من صحة الحل:' },
              { type: 'equation', latex: '\\bar{\\omega}=\\dot{\\bar{\\theta}}=-\\omega_0\\theta_{\\max}\\sin(\\omega_0t+\\varphi)' },
              { type: 'equation', latex: '\\bar{\\alpha}=(\\bar{\\theta})\'\'=-\\omega_0^2\\theta_{\\max}\\cos(\\omega_0t+\\varphi)=-\\omega_0^2\\bar{\\theta}\\qquad(2)' },
            ],
          },
          {
            type: 'state',
            title: 'نستنتج طبيعة الحركة والنبض الخاص',
            tone: 'proof',
            content: [
              { type: 'text', text: 'بالمساواة بين العلاقتين (1) و(2)، ومع كون k و IΔ موجبين، نجد:' },
              { type: 'equation', latex: '\\begin{aligned}-\\omega_0^2\\bar{\\theta}&=-\\frac{k}{I_\\Delta}\\bar{\\theta}\\\\\\Longrightarrow\\quad\\omega_0^2&=\\frac{k}{I_\\Delta}\\\\\\Longrightarrow\\quad\\omega_0&=\\sqrt{\\frac{k}{I_\\Delta}}>0\\end{aligned}' },
              { type: 'text', text: 'إذن طبيعة حركة نواس الفتل جيبية دورانية، ونبضها الخاص هو:' },
              { type: 'equation', latex: '\\boxed{\\omega_0=\\sqrt{\\frac{k}{I_\\Delta}}}' },
            ],
          },
          {
            type: 'state',
            title: 'استنتاج الدور الخاص',
            tone: 'forces',
            content: [
              { type: 'text', text: 'من العلاقة بين الدور والنبض الخاص:' },
              { type: 'equation', latex: 'T_0=\\frac{2\\pi}{\\omega_0}=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}' },
              { type: 'text', text: 'إذن الدور الخاص لنواس الفتل هو:' },
              { type: 'equation', latex: '\\boxed{T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}}' },
            ],
          },
          {
            type: 'state',
            title: 'نستنتج من علاقة الدور',
            tone: 'study',
            content: [
              { type: 'text', text: 'الدور لا يتعلق بالسعة الزاوية θmax، ويتناسب طرداً مع الجذر التربيعي لعزم عطالة جملة النواس حول محور الدوران (سلك الفتل):' },
              { type: 'equation', latex: 'T_0\\propto\\sqrt{I_\\Delta}' },
              { type: 'text', text: 'ويتناسب عكساً مع الجذر التربيعي لثابت فتل السلك. ويعطى ثابت فتل السلك بالعلاقة التالية، حيث k′ يتعلق بنوع مادة السلك، و2r قطر مقطعه، وL طوله:' },
              { type: 'equation', latex: 'k=k\\prime\\frac{(2r)^4}{L},\\qquad T_0\\propto\\frac{1}{\\sqrt{k}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 — PDF ص28-29 (الصفحتان المطبوعتان 27-28).',
      },
    ],
  },
  {
    id: 'torsion-theory-12',
    title: 'السؤال النظري 3',
    questions: [
      {
        question: 'انطلاقاً من مصونية الطاقة الميكانيكية برهن أن حركة نواس الفتل حركة جيبية دورانية.',
        answer: [
          {
            type: 'state',
            title: 'تذكير الاشتقاق الضمني',
            tone: 'study',
            content: [
              { type: 'text', text: 'نطبق قاعدة مشتق مقدار تابع مرفوع إلى مربع، ومشتقات المطال والسرعة الزاوية:' },
              { type: 'equation', latex: '\\bar{\\omega}=\\dot{\\bar{\\theta}},\\qquad \\bar{\\alpha}=\\dot{\\bar{\\omega}}' },
              { type: 'equation', latex: '\\frac{d}{dt}\\bigl(\\bar{\\theta}^{2}\\bigr)=2\\bar{\\theta}\\bar{\\omega},\\qquad \\frac{d}{dt}\\bigl(\\bar{\\omega}^{2}\\bigr)=2\\bar{\\omega}\\bar{\\alpha}' },
            ],
          },
          {
            type: 'state',
            title: 'الطاقة الميكانيكية الكلية',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'في النواس المثالي لا توجد ضياعات، والمقدار ثابت، إذن:' },
              { type: 'equation', latex: 'E_{tot}=E_p+E_k=\\frac12k\\bar{\\theta}^{2}+\\frac12I_\\Delta\\bar{\\omega}^{2}=\\mathrm{const.}\\qquad(*)' },
            ],
          },
          {
            type: 'state',
            title: 'اشتقاق العلاقة بالنسبة إلى الزمن',
            tone: 'forces',
            content: [
              { type: 'text', text: 'نشتق طرفي (*) بالنسبة إلى الزمن، ونطبق تذكير الاشتقاق الضمني:' },
              { type: 'equation', latex: '0=\\frac12k\\,2\\bar{\\theta}\\bar{\\omega}+\\frac12I_\\Delta\\,2\\bar{\\omega}\\bar{\\alpha}' },
              { type: 'equation', latex: '0=k\\bar{\\theta}\\bar{\\omega}+I_\\Delta\\bar{\\omega}\\bar{\\alpha}=\\bar{\\omega}\\left(k\\bar{\\theta}+I_\\Delta\\bar{\\alpha}\\right)' },
            ],
          },
          {
            type: 'state',
            title: 'المعادلة التفاضلية للحركة',
            tone: 'proof',
            content: [
              { type: 'text', text: 'أثناء الحركة يكون ω̅ ≠ 0، وعند اللحظات الطرفية نحصل على النتيجة بالاستمرارية:' },
              { type: 'equation', latex: 'k\\bar{\\theta}+I_\\Delta\\bar{\\alpha}=0\\quad\\Longrightarrow\\quad(\\bar{\\theta})\'\'=-\\frac{k}{I_\\Delta}\\bar{\\theta}\\qquad(1)' },
              { type: 'text', text: 'هذه معادلة تفاضلية من المرتبة الثانية تقبل حلاً جيبياً من الشكل:' },
              { type: 'equation', latex: '\\bar{\\theta}=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
            ],
          },
          {
            type: 'state',
            title: 'التحقق من صحة الحل',
            tone: 'study',
            content: [
              { type: 'text', text: 'نشتق تابع المطال الزاوي مرتين بالنسبة إلى الزمن:' },
              { type: 'equation', latex: '\\bar{\\omega}=\\dot{\\bar{\\theta}}=-\\omega_0\\theta_{\\max}\\sin(\\omega_0t+\\varphi)' },
              { type: 'equation', latex: '\\bar{\\alpha}=(\\bar{\\theta})\'\'=-\\omega_0^2\\theta_{\\max}\\cos(\\omega_0t+\\varphi)=-\\omega_0^2\\bar{\\theta}\\qquad(2)' },
            ],
          },
          {
            type: 'state',
            title: 'المقارنة والاستنتاج',
            tone: 'proof',
            content: [
              { type: 'text', text: 'بالمقارنة بين (1) و(2)، وبما أن k و IΔ موجبان، نجد:' },
              { type: 'equation', latex: '\\begin{aligned}-\\omega_0^2\\bar{\\theta}&=-\\frac{k}{I_\\Delta}\\bar{\\theta}\\\\\\Longrightarrow\\quad\\omega_0^2&=\\frac{k}{I_\\Delta}\\\\\\Longrightarrow\\quad\\omega_0&=\\sqrt{\\frac{k}{I_\\Delta}}>0\\end{aligned}' },
              { type: 'text', text: 'وبذلك تكون حركة نواس الفتل جيبية دورانية، وتابع المطال الزاوي الزمني هو:' },
              { type: 'equation', latex: '\\boxed{\\bar{\\theta}(t)=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 — PDF ص33 (الصفحة المطبوعة 32).',
      },
    ],
  },
  {
    id: 'torsion-theory-13',
    title: 'السؤال النظري 4',
    questions: [
      {
        question: 'نعلّق ساقين متماثلتين بسلكي فتل متماثلين طول الأول $l_1$ وطول الثاني $l_2$، فإذا علمت أن $T_{01}=2T_{02}$ أوجد العلاقة بين طولي السلكين.',
        answer: [
          {
            type: 'state',
            title: 'الحل',
            tone: 'study',
            content: [
              { type: 'text', text: 'لأن الساقين والسلكين متماثلين، فإن عزم عطالة الساقين متساوٍ وثابت مادة السلك ونصف قطر مقطع السلك متساويان. نكتب للعواسين قانون الدور الخاص، ونعوض فيه قانون ثابت فتل السلك.' },
            ],
          },
          {
            type: 'state',
            title: 'استخراج علاقة ثابت فتل السلك',
            tone: 'comparison',
            content: [
              { type: 'text', text: 'نعلم أن ثابت الفتل للسلك يعطى بالعلاقة:' },
              { type: 'equation', latex: 'k=k\\prime\\frac{(2r)^4}{l}' },
              { type: 'text', text: 'حيث k′ ثابت يتعلق بنوع مادة السلك، و2r قطر مقطع السلك، وl طول السلك.' },
            ],
          },
          {
            type: 'state',
            title: 'كتابة علاقة الدور',
            tone: 'forces',
            content: [
              { type: 'text', text: 'لدينا نواسان فتل، لكل منهما دور خاص معطى بالعلاقة:' },
              { type: 'equation', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}' },
              { type: 'text', text: 'نعوض قانون ثابت الفتل، ثم نضرب المقام بمقلوبه:' },
              { type: 'equation', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k\\prime\\dfrac{(2r)^4}{l}}}=2\\pi\\sqrt{\\frac{I_\\Delta l}{k\\prime(2r)^4}}' },
              { type: 'text', text: 'لأن بقية المقادير ثابتة، تكون علاقة الدور بطول السلك طردية التناسب مع الجذر التربيعي للطول:' },
              { type: 'equation', latex: '\\boxed{T_0=\\mathrm{const}\\sqrt{l}}' },
              { type: 'text', text: 'أي أن الدور الخاص يتناسب طردياً مع الجذر التربيعي لطول السلك.' },
            ],
          },
          {
            type: 'state',
            title: 'كتابة دوري النواسين',
            tone: 'comparison',
            content: [
              { type: 'equation', latex: 'T_{01}=\\mathrm{const}\\sqrt{l_1}' },
              { type: 'equation', latex: 'T_{02}=\\mathrm{const}\\sqrt{l_2}' },
            ],
          },
          {
            type: 'state',
            title: 'نسبة دور النواسين',
            tone: 'proof',
            content: [
              { type: 'text', text: 'نأخذ نسبة دوري النواسين، وعند الاختصار نحصل على:' },
              { type: 'equation', latex: '\\frac{T_{01}}{T_{02}}=\\frac{\\mathrm{const}\\sqrt{l_1}}{\\mathrm{const}\\sqrt{l_2}}=\\frac{\\sqrt{l_1}}{\\sqrt{l_2}}' },
              { type: 'text', text: 'من الفرض نعلم أن T₀₁ = 2T₀₂، لذلك:' },
              { type: 'equation', latex: '\\frac{2T_{02}}{T_{02}}=\\frac{\\sqrt{l_1}}{\\sqrt{l_2}}\\quad\\Longrightarrow\\quad 2=\\frac{\\sqrt{l_1}}{\\sqrt{l_2}}' },
              { type: 'text', text: 'نربع طرفي العلاقة لإيجاد العلاقة بين طول السلكين:' },
              { type: 'equation', latex: '4=\\frac{l_1}{l_2}\\quad\\Longrightarrow\\quad\\boxed{l_1=4l_2}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 — PDF ص33 (الصفحة المطبوعة 32).',
      },
    ],
  },
];
