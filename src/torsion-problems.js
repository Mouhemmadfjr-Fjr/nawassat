const allTorsionProblemSections = [
  {
    title: 'طريقة حل مسائل نواس الفتل',
    questions: [
      {
        question: 'كيف نختار العلاقات المناسبة عند تغيّر عزم العطالة أو تقسيم سلك الفتل؟',
        answer: [
          {
            type: 'tree',
            root: 'ابدأ بتحديد ما تغيّر، واحسب عزم العطالة الكلي حول محور الفتل.',
            rootLatex: 'I_\\Delta=\\sum_i I_i',
            branches: [
              {
                title: 'إضافة كتل أو تغيير توزيعها',
                steps: [
                  {
                    text: 'احسب عزم عطالة كل جزء حول المحور نفسه، ثم اجمع العزوم.',
                    latex: 'I_{\\Delta/\\mathrm{point}}=mr^2,\\qquad I_{\\Delta/\\mathrm{rod}}=\\frac{ML^2}{12},\\qquad I_{\\Delta/\\mathrm{disk}}=\\frac12MR^2',
                  },
                  {
                    text: 'إذا بقي سلك الفتل نفسه، يبقى ثابته k دون تغيير. احسب الدور الجديد ونسبة الدورين.',
                    latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}},\\qquad \\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{I_\\Delta^{\\prime}}{I_\\Delta}}',
                  },
                ],
              },
              {
                title: 'تقسيم سلك الفتل وتوصيل أجزائه على التوازي',
                steps: [
                  {
                    text: 'إذا كان طولا الجزأين $pL$ و$qL$، فاحسب ثابت فتل كل جزء عكسيًا مع طوله.',
                    latex: 'k_1=\\frac{k}{p},\\qquad k_2=\\frac{k}{q}',
                  },
                  {
                    text: 'اجمع ثوابتهما لإيجاد الثابت المكافئ، ثم احسب نسبة الدورين.',
                    latex: 'k_{\\mathrm{eq}}=k_1+k_2,\\qquad \\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{pq}{p+q}}',
                  },
                  {
                    text: 'إذا كان مجموع الطولين يساوي طول السلك الأصلي، فاستعمل الصورة المبسطة.',
                    latex: 'p+q=1\\;\\Longrightarrow\\;\\frac{T_0^{\\prime}}{T_0}=\\sqrt{pq};\\qquad (p,q)=\\left(\\frac12,\\frac12\\right)\\Rightarrow\\frac12,\\quad \\left(\\frac13,\\frac23\\right)\\Rightarrow\\frac{\\sqrt2}{3},\\quad \\left(\\frac14,\\frac34\\right)\\Rightarrow\\frac{\\sqrt3}{4}',
                  },
                ],
              },
            ],
          },
        ],
        sources: 'ملاحظات الفيزياء للأستاذ أنس أحمد — PDF ص 4 (الصفحة المطبوعة 3)، ملاحظات حل مسائل الفتل وتغيّر عزم العطالة.',
      },
    ],
  },
  {
    title: 'مسائل نواس الفتل',
    questions: [
      {
        title: 'المسألة الخامسة — المسألة العامة: الميقاتية',
        statement: 'يتألف نواس فتل من قرص متجانس وساق متجانسة وكتلتين نقطيتين، ويمر محور الفتل من مركز القرص ومنتصف الساق. كتلة القرص $M_1=0.12\\,\\mathrm{kg}$ ونصف قطره $R=0.05\\,\\mathrm{m}$، وكتلة الساق $M_2=0.012\\,\\mathrm{kg}$ وطولها $L=0.10\\,\\mathrm{m}$، وكتلة كل نقطة $m=0.05\\,\\mathrm{kg}$ على بعد $r=0.02\\,\\mathrm{m}$ من محور الفتل. ثابت الفتل $k=8\\times10^{-4}\\,\\mathrm{N\\,m/rad}$.',
        statementLatex: 'k=8\\times10^{-4}\\,\\mathrm{N\\,m/rad},\\qquad I_{\\Delta}=\\frac12M_1R^2+2mr^2+\\frac1{12}M_2L^2',
        requirements: [
          'احسب عزم عطالة الجملة حول محور الفتل.',
          'احسب الدور الخاص للجملة.',
          'إذا زاد الدور بمقدار 0.86 s، احسب البعد الجديد للكتلتين عن المحور والمسافة الجديدة بينهما.',
        ],
        answer: [
          {
            type: 'data',
            latex: '\\begin{aligned}M_1&=0.12\\,\\mathrm{kg},\\quad R&=0.05\\,\\mathrm{m}\\\\M_2&=0.012\\,\\mathrm{kg},\\quad L&=0.10\\,\\mathrm{m}\\\\m&=0.05\\,\\mathrm{kg},\\quad r&=0.02\\,\\mathrm{m}\\end{aligned}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — عزم عطالة الجملة',
            steps: [
              { step: '1', text: 'عزم عطالة القرص حول محور مار من مركزه', latex: 'I_{\\Delta/\\mathrm{disk}}=\\frac12M_1R^2=\\frac12(0.12)(0.05)^2=1.5\\times10^{-4}\\,\\mathrm{kg\\,m^2}' },
              { step: '2', text: 'عزم عطالة الكتلتين النقطيتين', latex: 'I_{\\Delta/\\mathrm{masses}}=2mr^2=2(0.05)(0.02)^2=4\\times10^{-5}\\,\\mathrm{kg\\,m^2}' },
              { step: '3', text: 'عزم عطالة الساق حول محور يمر من منتصفها', latex: 'I_{\\Delta/\\mathrm{rod}}=\\frac1{12}M_2L^2=\\frac1{12}(0.012)(0.10)^2=1\\times10^{-5}\\,\\mathrm{kg\\,m^2}' },
              { step: '4', text: 'نجمع عزوم العطالة للأجزاء حول محور الفتل نفسه', latex: '\\boxed{I_\\Delta=I_{\\Delta/\\mathrm{disk}}+I_{\\Delta/\\mathrm{masses}}+I_{\\Delta/\\mathrm{rod}}=2\\times10^{-4}\\,\\mathrm{kg\\,m^2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — الدور الخاص',
            steps: [
              { step: '1', text: 'نطبق علاقة الدور الخاص لنواس الفتل', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}' },
              { step: '2', text: 'نعوض عزم العطالة وثابت الفتل', latex: '\\boxed{T_0=2\\pi\\sqrt{\\frac{2\\times10^{-4}}{8\\times10^{-4}}}=\\pi\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — البعد الجديد بين الكتلتين',
            steps: [
              { step: '1', text: 'الدور الجديد بعد الزيادة', latex: 'T_0^{\\prime}=T_0+0.86=4\\,\\mathrm{s}' },
              { step: '2', text: 'نستخرج عزم العطالة الجديد من الدور', latex: 'I_\\Delta^{\\prime}=k\\left(\\frac{T_0^{\\prime}}{2\\pi}\\right)^2=32\\times10^{-5}\\,\\mathrm{kg\\,m^2}' },
              { step: '3', text: 'نطرح مساهمتي القرص والساق الثابتتين لإيجاد r′', latex: '32\\times10^{-5}=15\\times10^{-5}+10^{-1}(r^{\\prime})^2+10^{-5}' },
              { step: '4', text: 'بعد كل كتلة عن المحور، ثم المسافة بين الكتلتين', latex: '\\boxed{r^{\\prime}=0.04\\,\\mathrm{m}},\\qquad \\boxed{2r^{\\prime}=0.08\\,\\mathrm{m}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — المسألة الختامية على نواس الفتل، PDF ص 39 (الصفحة المطبوعة 38).',
      },
      {
        title: 'المسألة السابعة — المسألة الشاملة: الفقرة الفتلية',
        statement: 'ساق مهملة الكتلة طولها $L=1\\,\\mathrm{m}$ معلقة من منتصفها بسلك فتل ثابت فتله $K=0.1\\,\\mathrm{N\\,m/rad}$. نثبت كتلتين نقطيتين متساويتين $m_1=m_2=50\\,\\mathrm{g}$ عند طرفيها، ثم نزيحها $60^{\\circ}$ عن التوازن ونتركها دون سرعة ابتدائية. خذ $\\pi^2=10$.',
        statementLatex: 'L=1\\,\\mathrm{m},\\qquad m_1=m_2=0.05\\,\\mathrm{kg},\\qquad K=0.1\\,\\mathrm{N\\,m/rad},\\qquad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad}',
        requirements: [
          'احسب الدور الخاص واثبت أن صيغته الزمنية هي $\\theta(t)=\\frac{\\pi}{3}\\cos(2t)$.',
          'احسب الطاقة الكامنة عند $\\theta=\\frac{\\pi}{6}\\,\\mathrm{rad}$ والطاقة الحركية عندها.',
          'احسب السرعة الزاوية عند التوازن والتسارع الزاوي عند مرور الساق بزاوية $\\theta=-\\frac{\\pi}{4}\\,\\mathrm{rad}$.',
        ],
        answer: [
          {
            type: 'workedCase',
            title: 'المطلوب 1 — عزم العطالة والدور',
            steps: [
              { step: '1', text: 'نحسب عزم عطالة كل كتلة حول محور الفتل، ثم نجمعهما', latex: 'I_\\Delta=2m\\left(\\frac{L}{2}\\right)^2=2(0.05)(0.5)^2=0.025\\,\\mathrm{kg\\,m^2}' },
              { step: '2', text: 'النبض الخاص والدور الخاص', latex: '\\begin{aligned}\\omega_0&=\\sqrt{\\frac{K}{I_\\Delta}}=2\\,\\mathrm{rad/s}\\\\&\\boxed{T_0=\\frac{2\\pi}{\\omega_0}=\\pi\\,\\mathrm{s}}\\end{aligned}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تابع المطال الزاوي',
            steps: [
              { step: '1', text: 'الصيغة العامة للحركة', latex: '\\theta(t)=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
              { step: '2', text: 'عند t=0 تبدأ الحركة من المطال الأعظمي وبسرعة زاوية معدومة؛ لذلك φ=0', latex: '\\theta(0)=\\theta_{\\max},\\quad \\omega(0)=0\\quad\\Rightarrow\\quad\\varphi=0' },
              { step: '3', text: 'نعوض السعة والنبض الخاص', latex: '\\boxed{\\theta(t)=\\frac{\\pi}{3}\\cos(2t)}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — الطاقة والسرعة والتسارع',
            steps: [
              { step: '1', text: 'عند θ = π/6 نحسب طاقة الفتل والطاقة الكلية', latex: 'E_p=\\frac12K\\theta^2=\\frac{\\pi^2}{720}\\approx0.0137\\,\\mathrm{J},\\qquad E=\\frac12K\\theta_{\\max}^2=\\frac{\\pi^2}{180}\\approx0.0548\\,\\mathrm{J}' },
              { step: '2', text: 'طاقة الحركة تساوي الفرق بين الطاقة الكلية وطاقة الفتل', latex: 'E_k=E-E_p=\\frac{\\pi^2}{240}\\approx0.0411\\,\\mathrm{J}' },
              { step: '3', text: 'عند التوازن تكون السرعة الزاوية أعظمية', latex: '|\\omega_{\\max}|=\\omega_0\\theta_{\\max}=\\frac{2\\pi}{3}\\,\\mathrm{rad/s}' },
              { step: '4', text: 'التسارع الزاوي عند θ = −π/4 rad', latex: '\\alpha=-\\omega_0^2\\theta=-4\\left(-\\frac{\\pi}{4}\\right)=\\pi\\,\\mathrm{rad/s^2}' },
            ],
          },
        ],
        sources: 'مسائل أ.أنس أحمد مكتبتي 2024.pdf — المسألة رقم 4 في قسم نواس الفتل، PDF ص 6 (الصفحة المطبوعة 5).',
      },
      {
        title: 'المسألة الثامنة — المسألة الشاملة: الفقرة C (نواس الفتل)',
        statement: 'قرص تلة كتلته $m$ ونصف قطره $r=\\frac16\\,\\mathrm{m}$ معلق بسلك فتل من مركزه ويُدار أفقيًا بزاوية نصف دورة ثم يُترك من السكون. الدور الخاص $T_0=4\\,\\mathrm{s}$ وعزم عطالة القرص حول المحور $I_0=0.01\\,\\mathrm{kg\\,m^2}$.',
        statementLatex: 'T_0=4\\,\\mathrm{s},\\qquad r=\\frac16\\,\\mathrm{m},\\qquad I_0=\\frac12mr^2=0.01\\,\\mathrm{kg\\,m^2},\\qquad \\theta_{\\max}=\\pi\\,\\mathrm{rad}',
        requirements: [
          'احسب كتلة القرص.',
          'استنتج تابع المطال الزاوي العام.',
          'احسب السرعة الزاوية العظمى.',
          'احسب التسارع الزاوي عند $\\theta=-\\frac{\\pi}{2}\\,\\mathrm{rad}$.',
          'احسب طاقة الحركة عند التوازن.',
        ],
        answer: [
          {
            type: 'data',
            latex: 'T_0=4\\,\\mathrm{s},\\qquad I_0=0.01\\,\\mathrm{kg\\,m^2},\\qquad r=\\frac16\\,\\mathrm{m},\\qquad \\theta_{\\max}=\\pi\\,\\mathrm{rad}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — كتلة القرص',
            steps: [
              { step: '1', text: 'من قانون عطالة قرص حول محور مركزه', latex: 'I_0=\\frac12mr^2' },
              { step: '2', text: 'كتلة القرص', latex: 'm=\\frac{2I_0}{r^2}=\\frac{0.02}{1/36}=0.72\\,\\mathrm{kg}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تابع المطال الزاوي',
            steps: [
              { step: '1', text: 'من الدور الخاص نحسب النبض', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{\\pi}{2}\\,\\mathrm{rad/s}' },
              { step: '2', text: 'تُرك القرص من المطال الأعظمي دون سرعة ابتدائية، إذن φ=0', latex: '\\theta(0)=\\theta_{\\max},\\quad \\omega(0)=0\\quad\\Rightarrow\\quad\\varphi=0' },
              { step: '3', text: 'نعوض في تابع الحركة', latex: '\\boxed{\\theta(t)=\\pi\\cos\\left(\\frac{\\pi}{2}t\\right)}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — السرعة الزاوية العظمى',
            steps: [
              { step: '1', text: 'السرعة الزاوية العظمى', latex: '|\\omega_{\\max}|=\\omega_0\\theta_{\\max}=\\frac{\\pi^2}{2}\\,\\mathrm{rad/s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — التسارع الزاوي عند θ = −π/2 rad',
            steps: [
              { step: '1', text: 'نطبق علاقة التسارع الزاوي عند الزاوية المحددة', latex: '\\alpha=-\\omega_0^2\\theta=-\\left(\\frac{\\pi}{2}\\right)^2\\left(-\\frac{\\pi}{2}\\right)=\\frac{\\pi^3}{8}\\,\\mathrm{rad/s^2}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — طاقة الحركة عند التوازن',
            steps: [
              { step: '1', text: 'عند التوازن تكون الطاقة كلها حركية، ونحسبها من السرعة الزاوية العظمى', latex: 'E_k=\\frac12I_0\\omega_{\\max}^2=\\frac12(0.01)\\left(\\frac{\\pi^2}{2}\\right)^2\\approx0.1217\\,\\mathrm{J}' },
            ],
          },
        ],
        sources: 'مسائل أ.أنس أحمد مكتبتي 2024.pdf — المسألة رقم 3، الفقرة C، المتممة للفقرتين A وB في مسائل النواس الثقلي المركب، PDF ص 8 (الصفحة المطبوعة 7).',
      },
      {
        title: 'المسألة الأولى — تطبيق الدرس الأول: القرص المتجانس',
        statement: 'يتألف نواس فتل من قرص متجانس كتلته $m=2\\,\\mathrm{kg}$ ونصف قطره $r=4\\,\\mathrm{cm}$، معلّق بسلك فتل شاقولي ثابت فتله $k=16\\times10^{-3}\\,\\mathrm{N\\,m/rad}$ إلى مركزه. يدير القرص أفقيًا بزاوية $\\theta=\\frac{\\pi}{4}\\,\\mathrm{rad}$، ونتركه عند اللحظة $t=0$ دون سرعة ابتدائية.',
        statementLatex: 'm=2\\,\\mathrm{kg},\\quad r=4\\times10^{-2}\\,\\mathrm{m},\\quad k=16\\times10^{-3}\\,\\mathrm{N\\,m/rad},\\quad \\theta(0)=\\theta_{\\max}=\\frac{\\pi}{4}\\,\\mathrm{rad}',
        requirements: [
          'احسب الدور الخاص للنواس.',
          'استنتج تابع المطال الزاوي $\\bar{\\theta}(t)$ من الشكل العام.',
          'احسب الطاقة الكامنة والطاقة الحركية عندما يكون المطال الزاوي $\\bar{\\theta}=\\frac{\\pi}{8}\\,\\mathrm{rad}$.',
        ],
        answer: [
          {
            type: 'workedCase',
            title: 'المطلوب 1 — الدور الخاص',
            steps: [
              { step: '1', text: 'نحسب عزم عطالة القرص حول محور عمودي على مستواه ومار بمركزه', latex: 'I_{\\Delta/\\mathrm{disk}}=\\frac12mr^2=\\frac12(2)(4\\times10^{-2})^2=16\\times10^{-4}\\,\\mathrm{kg\\,m^2}' },
              { step: '2', text: 'نكتب عزم العطالة والنبض الخاص للدور المعتمد على ثابت الفتل لا على السعة', latex: 'I_\\Delta=16\\times10^{-4}\\,\\mathrm{kg\\,m^2},\\qquad \\omega_0=\\sqrt{\\frac{k}{I_\\Delta}}=\\sqrt{\\frac{16\\times10^{-3}}{16\\times10^{-4}}}=\\sqrt{10}\\,\\mathrm{rad/s}' },
              { step: '3', text: 'نحسب الدور الخاص من النبض الخاص', latex: '\\boxed{T_0=\\frac{2\\pi}{\\omega_0}=\\frac{2\\pi}{\\sqrt{10}}\\approx1.99\\,\\mathrm{s}}' },
              { step: '4', text: 'حل إضافي من علاقة الدور مباشرة: نعوض عزم العطالة وثابت الفتل في T₀ = 2π√(IΔ/k)', latex: 'T_0=2\\pi\\sqrt{\\frac{16\\times10^{-4}}{16\\times10^{-3}}}=2\\pi\\sqrt{10^{-1}}=\\frac{2\\pi}{\\sqrt{10}}\\approx1.99\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تابع المطال الزاوي مع الزمن',
            steps: [
              { step: '1', text: 'الصلّة الزمنية العامة للحركة جيبية دورانية هي', latex: '\\bar{\\theta}(t)=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
              { step: '2', text: 'نحسب النبض الخاص من الدور الخاص المعطى بحساب المسألة السابقة', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{2\\pi}{2}=\\pi\\,\\mathrm{rad/s}' },
              { step: '3', text: 'نوجد الطور الابتدائي من شرط البدء عند t = 0', latex: '\\theta(0)=\\theta_{\\max},\\qquad \\bar{\\omega}(0)=0' },
              { step: '4', text: 'نعوض السعة والنبض والطور الابتدائي فنحصل على تابع المطال', latex: '\\theta_{\\max}=\\theta_{\\max}\\cos\\varphi\\Rightarrow\\varphi=0,\\qquad \\boxed{\\bar{\\theta}(t)=\\frac{\\pi}{4}\\cos(\\pi t)\\,\\mathrm{rad}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — الطاقة الكامنة والطاقة الحركية عند θ̄ = π/8 rad',
            steps: [
              { step: '1', text: 'نحسب الطاقة الكامنة الزاوية عند المطال المطلوب', latex: 'E_p=\\frac12k\\theta^2=\\frac12(16\\times10^{-3})\\left(\\frac{\\pi}{8}\\right)^2=125\\times10^{-5}\\,\\mathrm{J}' },
              { step: '2', text: 'نحسب الطاقة الميكانيكية الكلية عند المطال الأعظمي', latex: 'E_{tot}=\\frac12k\\theta_{\\max}^2=\\frac12(16\\times10^{-3})\\left(\\frac{\\pi}{4}\\right)^2=500\\times10^{-5}\\,\\mathrm{J}' },
              { step: '3', text: 'بمصونية الطاقة تساوي الطاقة الحركية الفرق بين الطاقة الكلية والطاقة الكامنة', latex: 'E_k=E_{tot}-E_p=(500-125)\\times10^{-5}=375\\times10^{-5}\\,\\mathrm{J}' },
              { step: '4', text: 'النتيجتان النهائيتان بصيغة صندوقية', latex: '\\boxed{E_p=125\\times10^{-5}\\,\\mathrm{J}},\\qquad \\boxed{E_k=375\\times10^{-5}\\,\\mathrm{J}}' },
              { step: '5', text: 'حل إضافي مباشرة من السرعة الزاوية عند θ̄ = π/8 rad', latex: '\\bar{\\omega}^2=\\omega_0^2(\\theta_{\\max}^2-\\theta^2)=10\\left(\\frac{\\pi^2}{16}-\\frac{\\pi^2}{64}\\right)=\\frac{15\\pi^2}{32},\\qquad E_k=\\frac12I_\\Delta\\bar{\\omega}^2=375\\times10^{-5}\\,\\mathrm{J}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — المسألة الأولى (درس)، PDF ص 34 (الصفحة المطبوعة 33)؛ والنوطة الشاملة لفيزياء البكالوريا.pdf — المسألة الأولى في نواس الفتل، PDF ص 16 (الصفحة المطبوعة 16).',
      },
      {
        title: 'المسألة الثانية — تطبيق الدرس الثاني: ساق وكتلتان نقطيتان',
        statement: 'ساق مهملة الكتلة طولها $L$، تُثبت كتلة نقطية مقدارها $m=125\\,\\mathrm{g}$ عند طرفيها. تُعلّق الساق من منتصفها بسلك فتل شاقولي ثابت فتله $k=16\\times10^{-3}\\,\\mathrm{N\\,m/rad}$. يهتز النواس دورة دورانية جيبية دورها $T_0=2.5\\,\\mathrm{s}$، وتُحرف الساق بزاوية $\\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad}$ ثم تُترك عند اللحظة $t=0$ دون سرعة ابتدائية. خذ $\\pi^2=10$.',
        statementLatex: 'm=125\\times10^{-3}\\,\\mathrm{kg},\\quad k=16\\times10^{-3}\\,\\mathrm{N\\,m/rad},\\quad T_0=2.5\\,\\mathrm{s},\\quad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad}',
        knownLatex: 'T_0=2.5\\,\\mathrm{s},\\qquad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad},\\qquad \\varphi=0',
        unknownLatex: '\\bar{\\omega}_1=\\text{السرعة الزاوية عند أول مرور بالتوازن}',
        methodLatex: 't_1=\\frac{T_0}{4}\\;\\longrightarrow\\;\\dot{\\bar{\\theta}}(t)=-\\omega_0\\theta_{\\max}\\sin(\\omega_0t+\\varphi)',
        knownLatex: 'm=125\\times10^{-3}\\,\\mathrm{kg},\\qquad k=16\\times10^{-3}\\,\\mathrm{N\\,m/rad},\\qquad T_0=2.5\\,\\mathrm{s}',
        unknownLatex: 'I_\\Delta=\\text{المطلوب الوسيط},\\qquad L=\\text{المطلوب النهائي}',
        methodLatex: 'I_\\Delta=k\\left(\\frac{T_0}{2\\pi}\\right)^2\\;\\longrightarrow\\;I_\\Delta=2m\\left(\\frac{L}{2}\\right)^2\\;\\longrightarrow\\;L',
        requirements: [
          'استنتج تابع المطال الزاوي $\\bar{\\theta}(t)$ من الشكل العام للحركة.',
          'احسب قيمة السرعة الزاوية عند مرور الساق بوضع التوازن للمرة الأولى.',
          'احسب طول الساق $L$.',
        ],
        answer: [
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تابع المطال الزاوي',
            steps: [
              { step: '1', text: 'نكتب الصيغة العامة للحركة جيبية دورانية', latex: '\\bar{\\theta}(t)=\\theta_{\\max}\\cos(\\omega_0t+\\varphi)' },
              { step: '2', text: 'نستخرج النبض الخاص من الدور المعطى', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{2\\pi}{2.5}=\\frac{4\\pi}{5}\\,\\mathrm{rad/s}' },
              { step: '3', text: 'تُترك الساق من المطال الأعظمي دون سرعة ابتدائية. عند t = 0 يكون المطال θmax والسرعة الزاوية معدومة؛ اشتقاق المطال يثبت قيمة φ', latex: '\\bar{\\theta}(0)=\\theta_{\\max}\\cos\\varphi=\\theta_{\\max}\\Rightarrow\\cos\\varphi=1,\\qquad \\dot{\\bar{\\theta}}(t)=-\\omega_0\\theta_{\\max}\\sin(\\omega_0t+\\varphi)' },
              { step: '4', text: 'شرط انعدام السرعة الابتدائية يعطي sin φ = 0، والقيمة المشتركة مع cos φ = 1 هي φ = 0؛ نعوض السعة والنبض والطور الابتدائي', latex: '\\dot{\\bar{\\theta}}(0)=0\\Rightarrow\\sin\\varphi=0,\\qquad \\varphi=0,\\qquad \\boxed{\\bar{\\theta}(t)=\\frac{\\pi}{3}\\cos\\left(\\frac{4\\pi}{5}t\\right)}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — السرعة الزاوية عند أول مرور بالتوازن',
            steps: [
              { step: '1', text: 'المعلوم هنا هو الدور الخاص T₀، والسعة θmax، والطور الابتدائي φ = 0 من تَرك الساق دون سرعة ابتدائية عند المطال الأعظمي. المجهول هو السرعة الزاوية الموقعة عند أول مرور بالتوازن.', latex: 'T_0=2.5\\,\\mathrm{s},\\qquad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad},\\qquad \\varphi=0' },
              { step: '2', text: 'نستخدم قانون مشتقة المطال؛ هو الأنسب لأن المسألة تعطي الدور والسعة والطور، وتعطي الزمن المطلوب، ولدينا تابع المطال والنبض الخاص. القوانين البديلة هي: \\barω²=ω₀²(θmax²−θ²) ويحتاج المطال اللحظي θ، وقانون التسارع يعطي α لا ω، وقانون الطاقة يحتاج عزم عطالة وطاقة كامنة غير مستخرجة في هذا الطلب؛ لذلك لا تكفي معطيات هذه القوانين للحل المباشر هنا', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{4\\pi}{5}\\,\\mathrm{rad/s},\\qquad \\bar{\\omega}(t)=\\dot{\\bar{\\theta}}(t)=-\\omega_0\\theta_{\\max}\\sin(\\omega_0t+\\varphi)' },
              { step: '3', text: 'يحدث أول مرور بوضع التوازن بعد ربع دور كامل. نبين زمنه ثم نعوض في تابع السرعة الزاوية؛ الإشارة السالبة في الحل وفق الاصطلاح المعتمد تؤكد جهة المرور الأولى', latex: 't_1=\\frac{T_0}{4}=0.625\\,\\mathrm{s},\\qquad \\bar{\\omega}(t_1)=-\\frac{4\\pi}{5}\\frac{\\pi}{3}\\sin\\left(\\frac{4\\pi}{5}\\times0.625\\right)' },
              { step: '4', text: 'نبسط الزاوية الزمنية؛ بما أن π² = 10 نحصل على سرعة سعوية سالبة عند أول مرور بالتوازن', latex: '\\omega_0t_1=\\frac{4\\pi}{5}\\times\\frac58=\\frac{\\pi}{2},\\qquad \\boxed{\\bar{\\omega}_1=-\\frac{4\\pi^2}{15}=-\\frac{8}{3}\\,\\mathrm{rad/s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — طول الساق',
            steps: [
              { step: '1', text: 'المعلوم: الدور الخاص، وثابت الفتل، وكتلة كل واحدة من الكتلتين. نبحث عن عزم العطالة أولًا ثم نستخرج طول الساق.', latex: 'T_0=2.5\\,\\mathrm{s},\\qquad k=0.016\\,\\mathrm{N\\,m/rad},\\qquad m=0.125\\,\\mathrm{kg}' },
              { step: '2', text: 'من علاقة الدور الخاص نعزل عزم العطالة. وبما أن π² = 10 فإن 4π² = 40.', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}\\;\\Rightarrow\\;I_\\Delta=k\\left(\\frac{T_0}{2\\pi}\\right)^2=0.016\\frac{(2.5)^2}{40}' },
              { step: '3', text: 'نعوض ونحسب عزم العطالة بقيم عشرية مختصرة.', latex: 'I_\\Delta=0.016\\times\\frac{6.25}{40}=0.0025\\,\\mathrm{kg\\,m^2}' },
              { step: '4', text: 'الساق مهملة الكتلة، لذا يأتي عزم العطالة من الكتلتين فقط؛ تبعد كل منهما L/2 عن المحور.', latex: 'I_\\Delta=2m\\left(\\frac{L}{2}\\right)^2=\\frac{mL^2}{2}' },
              { step: '5', text: 'نعوض كتلة كل نقطة m = 0.125 kg في العلاقة الهندسية.', latex: 'I_\\Delta=\\frac{0.125L^2}{2}=0.0625L^2' },
              { step: '6', text: 'نساوي التعبير الهندسي بعزم العطالة المحسوب، ثم نأخذ الجذر الموجب لأن L طول.', latex: '0.0025=0.0625L^2\\;\\Rightarrow\\;L^2=\\frac{0.0025}{0.0625}=0.04\\;\\Rightarrow\\;\\boxed{L=0.20\\,\\mathrm{m}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — المسألة الثانية (درس)، PDF ص 35 (الصفحة المطبوعة 34)؛ والنوطة الشاملة لفيزياء البكالوريا.pdf — المسألة الثانية في نواس الفتل، PDF ص 17.',
      },
      {
        title: 'المسألة الثالثة — تطبيق الدرس الثالث: الساق وسلك الفتل',
        statement: 'ساق أفقية متجانسة معلقة من منتصفها بسلك فتل. عزم عطالتها حول محور الفتل $I_{\\Delta/\\mathrm{rod}}=2\\times10^{-3}\\,\\mathrm{kg\\,m^2}$، ودورها $T_0=1\\,\\mathrm{s}$، وتُزاح إلى $\\theta_{\\max}=60^{\\circ}$ ثم تترك من السكون. طول الساق $L=0.40\\,\\mathrm{m}$. في جزء لاحق تثبت كتلتان نقطيتان $m_1=m_2=75\\,\\mathrm{g}$ عند طرفيها.',
        statementLatex: 'I_{\\Delta/\\mathrm{rod}}=2\\times10^{-3}\\,\\mathrm{kg\\,m^2},\\quad T_0=1\\,\\mathrm{s},\\quad L=0.40\\,\\mathrm{m},\\quad m_1=m_2=0.075\\,\\mathrm{kg},\\quad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad}',
        knownLatex: 'I_{\\Delta/\\mathrm{rod}}=2\\times10^{-3}\\,\\mathrm{kg\\,m^2},\\qquad T_0=1\\,\\mathrm{s},\\qquad \\theta_{\\max}=60^{\\circ},\\qquad L=0.40\\,\\mathrm{m}',
        unknownLatex: 'k,\\;\\bar{\\theta}(t),\\;\\bar{\\omega},\\;\\bar{\\alpha},\\;I_\\Delta^{\\prime},\\;T_0^{\\prime},\\;k_{\\mathrm{eq}}',
        methodLatex: 'k=I_\\Delta\\omega_0^2\\;\\longrightarrow\\;\\bar{\\theta}(t)=\\theta_{\\max}\\cos(\\omega_0t)\\;\\longrightarrow\\;I_\\Delta^{\\prime},T_0^{\\prime}\\;\\longrightarrow\\;k_{\\mathrm{eq}},T_0^{\\prime}',
        requirements: [
          'احسب ثابت الفتل $k$ واكتب تابع المطال الزاوي للساق قبل إضافة الكتلتين.',
          'احسب السرعة الزاوية عند المرور الأول والثاني بوضع التوازن، ثم احسب التسارع الزاوي عند $\\bar{\\theta}=-\\frac{\\pi}{6}\\,\\mathrm{rad}$.',
          'بعد تثبيت الكتلتين النقطيتين عند طرفي الساق احسب $I_\\Delta$ الجديد والدور الخاص الجديد.',
          'إذا ضوعف طول سلك الفتل مع ثبات مادته وقطره احسب نسبة $\\frac{k^{\\prime}}{k}$ ونسبة $\\frac{T_0^{\\prime}}{T_0}$.',
          'إذا قُسم السلك إلى نصفيه المتساويين وعُلقت بهما الساق إلى أعلى وإلى أسفل احسب $k_{\\mathrm{eq}}$ والدور الجديد.',
          'إذا قُسم السلك إلى جزأين طولهما $\\frac{L}{3}$ و$\\frac{2L}{3}$ وعُلقت بهما الساق احسب $k_{\\mathrm{eq}}$ والدور الجديد.',
        ],
        answer: [
          {
            type: 'workedCase',
            title: 'المطلوب 1 — ثابت الفتل وتابع المطال',
            steps: [
              { step: '1', text: 'المعلوم: عزم عطالة الساق IΔ/ساق = 2×10⁻³ kg·m² والدور T₀ = 1 s؛ المجهول: ثابت الفتل k والنبض الخاص ω₀.', latex: 'I_{\\Delta}=2\\times10^{-3}\\,\\mathrm{kg\\,m^2},\\qquad T_0=1\\,\\mathrm{s}' },
              { step: '2', text: 'نطبق قانون الدور الخاص ونستنتج النبض الخاص أولًا', latex: '\\omega_0=\\frac{2\\pi}{T_0}=2\\pi\\,\\mathrm{rad/s}' },
              { step: '3', text: 'نجد ثابت الفتل من العلاقة k = IΔω₀². هذه هي السلسلة الفيزيائية الصحيحة: T₀ → ω₀ → k', latex: 'k=I_\\Delta\\omega_0^2=(2\\times10^{-3})(2\\pi)^2=8\\times10^{-2}\\,\\mathrm{N\\,m/rad}' },
              { step: '4', text: 'تُترك الساق عند المطال الأعظمي θmax = π/3 دون سرعة ابتدائية، فلكي يكون θ̄(0)=θmax يكون الطور الابتدائي φ=0، ولكي يكون θ̇(0)=0 يصح اشتقاق الحل', latex: '\\bar{\\theta}(t)=\\theta_{\\max}\\cos(\\omega_0t+\\varphi),\\qquad \\varphi=0' },
              { step: '5', text: 'نعوض θmax وω₀ في تابع المطال الزاوي', latex: '\\boxed{\\bar{\\theta}(t)=\\frac{\\pi}{3}\\cos(2\\pi t)}' },
              { step: '6', text: 'مشتقته تعطي السرعة والتسارع الزاويين اللذين نحتاجهما لاحقًا', latex: '\\bar{\\omega}(t)=-2\\pi\\frac{\\pi}{3}\\sin(2\\pi t),\\qquad \\bar{\\alpha}(t)=-(2\\pi)^2\\bar{\\theta}(t)' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — السرعة والتسارع الزاويان',
            steps: [
              { step: '1', text: 'المرور الأول بوضع التوازن يقع بعد ربع دورة: t₁=T₀/4. المرور الثاني بالتوازن في نصف الدورة التالية يكون t₂=3T₀/4', latex: 't_1=\\frac14\\,\\mathrm{s},\\qquad t_2=\\frac34\\,\\mathrm{s}' },
              { step: '2', text: 'نستخدم مشتقة تابع المطال، لا نحتاج افتراض θ=0 لحسابها؛ عند المرور بالتوازن تكون زاوية المطال صفراً لكوننا عند توازن، لكن القانون المستخدم هو مشتقة تابع المطال', latex: '\\bar{\\omega}(t)=-\\frac{2\\pi^2}{3}\\sin(2\\pi t)' },
              { step: '3', text: 'عند t₁ يكون sin(π/2)=+1 فتكون السرعة سالبة، وعند t₂ يكون sin(3π/2)=-1 فتكون السرعة موجبة', latex: '\\bar{\\omega}_1=-\\frac{2\\pi^2}{3}\\approx-\\frac{20}{3}\\,\\mathrm{rad/s},\\qquad \\bar{\\omega}_2=+\\frac{2\\pi^2}{3}\\approx+\\frac{20}{3}\\,\\mathrm{rad/s}' },
              { step: '4', text: 'نحسب التسارع الزاوي عند المطال المعطى مباشرة من القانون ᾱ=−ω₀²θ̄؛ هنا لا نستبدل θ بإشارة صفر لأن المطلوب عند θ̄=−π/6 rad', latex: '\\bar{\\alpha}=-\\omega_0^2\\bar{\\theta}=-(2\\pi)^2\\left(-\\frac{\\pi}{6}\\right)=\\frac{2\\pi^3}{3}\\,\\mathrm{rad/s^2}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — إضافة الكتلتين النقطيتين',
            steps: [
              { step: '1', text: 'المعلومات: عزم عطالة الساق وحدها، وكتلتان نقطيتان. ثابت الفتل لم يتغير لأن السلك بقي نفسه. المعطيات $r=\\frac{L}{2}=0.20\\,\\mathrm{m}$ و$m=75\\,\\mathrm{g}$ لكل كتلة.', latex: 'I_{\\Delta/\\mathrm{rod}}=2\\times10^{-3}\\,\\mathrm{kg\\,m^2},\\qquad r=0.20\\,\\mathrm{m},\\qquad m=75\\times10^{-3}\\,\\mathrm{kg}' },
              { step: '2', text: 'عزم عطالة كتلة نقطية حول المحور هو $mr^2$؛ ولوجود كتلتين متماثلتين نضيف $2mr^2$.', latex: 'I_{\\Delta/masses}=2mr^2=2(75\\times10^{-3})(0.20)^2=6\\times10^{-3}\\,\\mathrm{kg\\,m^2}' },
              { step: '3', text: 'نجمع عزم عطالة الساق وعزم الكتلتين حول المحور نفسه', latex: 'I_\\Delta^{\\prime}=I_{\\Delta/\\mathrm{rod}}+I_{\\Delta/masses}=2\\times10^{-3}+6\\times10^{-3}=8\\times10^{-3}\\,\\mathrm{kg\\,m^2}' },
              { step: '4', text: 'ثابت الفتل لم يتغير، لذلك نستخدم نسبة الدورين المستخرجة من $T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{k}}$.', latex: '\\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{I_\\Delta^{\\prime}}{I_\\Delta}}=\\sqrt{\\frac{8\\times10^{-3}}{2\\times10^{-3}}}=2' },
              { step: '5', text: 'نعوض الدور الأصلي $T_0=1\\,\\mathrm{s}$.', latex: '\\boxed{T_0^{\\prime}=2\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — مضاعفة طول سلك التعليق',
            steps: [
              { step: '1', text: 'ثابت الفتل لسلك دائرية منتظم يتناسب عكسيًا مع طوله عند ثبات المادّة والقطر', latex: 'k=k^{\\prime}\\frac{(2r_{wire})^4}{L_{wire}}\\;\\Rightarrow\\;k\\propto\\frac1{L_{wire}}' },
              { step: '2', text: 'عند مضاعفة طول السلك ينخفض ثابت الفتل إلى النصف مع بقاء عزم عطالة الساق ثابتًا', latex: 'k^{\\prime}=\\frac{k}{2},\\qquad \\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{k}{k^{\\prime}}}=\\sqrt2' },
              { step: '3', text: 'نعوض الدور الأصلي T₀=1 s', latex: '\\boxed{T_0^{\\prime}=\\sqrt2\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — تقسيم السلك إلى قسمين متساويين',
            steps: [
              { step: '1', text: 'نقسم السلك المتعادل بعد إزالة الكتل إلى قسمين طول كل منهما L/2 ونعلقهما بأعلى وأسفل الساق بالتوازي في التأثير', latex: 'L_1=L_2=\\frac L2' },
              { step: '2', text: 'يكون ثابت الفتل لكل جزء ضعف الثابت الأصلي لأن الطول في k يتناسب عكسياً مع الطول', latex: 'k_1=k_2=k\\frac{L}{L/2}=2k' },
              { step: '3', text: 'نجمع الثابتين لأن القسمين يؤثران بالتوازي معًا', latex: '\\boxed{k_{eq}=k_1+k_2=4k}' },
              { step: '4', text: 'مع بقاء عزم عطالة الساق وحدها ثابتًا نطبق نسبة الدورين', latex: '\\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{k}{k_{eq}}}=\\sqrt{\\frac14}=\\frac12' },
              { step: '5', text: 'الدور الجديد من عزم عطالة الساق نفسه وثابت الفتل المكافئ', latex: '\\boxed{T_0^{\\prime}=0.5\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 6 — تقسيم السلك إلى ثلث وثلثين',
            steps: [
              { step: '1', text: 'القسم الأول طوله L/3 والقسم الثاني طوله 2L/3؛ ثابت كل قسم يتناسب عكسيًا مع طولَه', latex: 'k_1=k\\frac{L}{L/3}=3k,\\qquad k_2=k\\frac{L}{2L/3}=\\frac32k' },
              { step: '2', text: 'الجزآن مثبتان بالتوازي، إذن نجمع ثابتَي الفتل', latex: 'k_{eq}=k_1+k_2=3k+\\frac32k=\\boxed{\\frac92k}' },
              { step: '3', text: 'نقارن الدورين مع بقاء عزم عطالة الساق وحدها', latex: '\\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{k}{k_{eq}}}=\\sqrt{\\frac29}=\\frac{\\sqrt2}{3}' },
              { step: '4', text: 'بما أن T₀=1 s تكون النتيجة النهائية', latex: '\\boxed{T_0^{\\prime}=\\frac{\\sqrt2}{3}\\,\\mathrm{s}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — المسألة الثالثة (درس)، PDF ص 36–37 (الصفحتان المطبوعتان 35–36)؛ والنوطة الشاملة لفيزياء البكالوريا.pdf — المسألة الثالثة في نواس الفتل، PDF ص 18–19.',
      },
      {
        title: 'المسألة الرابعة — تطبيقات الدرس: تغيّر طول السلك وتقسيمه',
        statement: 'نواس فتل له عزم عطالة $I_\\Delta$ ثابت، وسلكه دائري منتظم. إذا ضوعف طول السلك مع بقاء مادته وقطره ثابتين، فما العلاقة بين ثابت الفتل والدور الجديدين؟',
        statementLatex: 'k=k^{\\prime}\\frac{(2r_{\\mathrm{wire}})^4}{L_{\\mathrm{wire}}},\\qquad I_\\Delta=\\mathrm{constant}',
        requirements: [
          'احسب نسبة ثابت الفتل الجديد إلى القديم.',
          'استنتج نسبة الدور الجديد إلى الدور الأصلي.',
          'لسلكين متماثلين في المادة والقطر، إذا كان $T_{01}=2T_{02}$، أوجد نسبة طولي السلكين.',
          'قُسّم السلك إلى جزأين طولهما $\\frac{L}{3}$ و$\\frac{2L}{3}$ وثُبّتا على التوازي. احسب ثابت الفتل المكافئ ونسبة الدور الجديد إلى الأصلي.',
        ],
        answer: [
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تغير ثابت الفتل',
            steps: [
              { step: '1', text: 'ثابت الفتل يتناسب عكسيًا مع طول السلك عند ثبات مادته وقطره', latex: 'k\\propto\\frac{1}{L_{\\mathrm{wire}}}' },
              { step: '2', text: 'عند مضاعفة الطول', latex: '\\boxed{\\frac{k_2}{k_1}=\\frac{L_1}{L_2}=\\frac12}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تغير الدور',
            steps: [
              { step: '1', text: 'عزم العطالة لم يتغير، والدور يتناسب مع $\\frac{1}{\\sqrt{k}}$.', latex: '\\frac{T_{02}}{T_{01}}=\\sqrt{\\frac{k_1}{k_2}}' },
              { step: '2', text: 'نعوض نسبة ثابت الفتل', latex: '\\boxed{T_{02}=\\sqrt{2}\\,T_{01}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — مقارنة طولي سلكين',
            steps: [
              { step: '1', text: 'مع تماثل بقية المقادير يتناسب الدور طرديًا مع الجذر التربيعي لطول السلك', latex: '\\frac{T_{01}}{T_{02}}=\\sqrt{\\frac{L_1}{L_2}}' },
              { step: '2', text: 'نعوض نسبة الدور ثم نربع الطرفين', latex: '2=\\sqrt{\\frac{L_1}{L_2}}\\quad\\Rightarrow\\quad\\boxed{L_1=4L_2}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — تقسيم السلك إلى ثلث وثلثين',
            steps: [
              { step: '1', text: 'ثابت الفتل يتناسب عكسيًا مع طول كل جزء، ونجمع الثابتين لأنهما على التوازي', latex: 'k_1=3k,\\qquad k_2=\\frac32k,\\qquad k_{\\mathrm{eq}}=\\frac92k' },
              { step: '2', text: 'عزم العطالة ثابت، لذا', latex: '\\frac{T_0^{\\prime}}{T_0}=\\sqrt{\\frac{k}{k_{\\mathrm{eq}}}}=\\boxed{\\frac{\\sqrt2}{3}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — سؤال نظري 13 وتطبيقات طول السلك وتقسيمه، PDF ص 33 و38 (المطبوعتان 32 و37)؛ ومسائل أ.أنس أحمد مكتبتي 2024.pdf — المسألة 5 في قسم نواس الفتل، PDF ص 6؛ والنوطة الشاملة لفيزياء البكالوريا.pdf — تطبيق مضاعفة طول السلك، PDF ص 16.',
      },
      {
        title: 'المسألة السادسة — المسألة العامة: نواس الفتل',
        statement: 'في الفقرة الفتلية من المسألة العامة الخامسة في دفتر البيان، تُستبدل الكتلة $m_2$ لتصبح $m_1=m_2=0.2\\,\\mathrm{kg}$ عند طرفي ساق مهملة الكتلة طولها $L=1\\,\\mathrm{m}$ ومعلقة من منتصفها بسلك فتل. يهتز النواس بدور خاص $T_0=2\\pi\\,\\mathrm{s}$. احسب ثابت فتل السلك، ثم احسب التسارع الزاوي عند المطال الزاوي $\\theta=0.5\\,\\mathrm{rad}$.',
        statementLatex: 'm_1=m_2=0.2\\,\\mathrm{kg},\\qquad L=1\\,\\mathrm{m},\\qquad T_0=2\\pi\\,\\mathrm{s},\\qquad \\theta=0.5\\,\\mathrm{rad}',
        requirements: [
          'احسب ثابت فتل سلك التعليق.',
          'احسب التسارع الزاوي عند $\\theta=0.5\\,\\mathrm{rad}$.',
        ],
        answer: [
          {
            type: 'data',
            latex: 'm_1=m_2=0.2\\,\\mathrm{kg},\\qquad r_1=r_2=\\frac{L}{2}=0.5\\,\\mathrm{m},\\qquad T_0=2\\pi\\,\\mathrm{s}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — ثابت فتل سلك التعليق',
            steps: [
              { step: '1', text: 'عزم عطالة الكتلتين حول محور الفتل المار بمنتصف الساق', latex: 'I_\\Delta=2m\\left(\\frac{L}{2}\\right)^2=2(0.2)(0.5)^2=0.1\\,\\mathrm{kg\\,m^2}' },
              { step: '2', text: 'نستخرج النبض الخاص من الدور المعطى', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{2\\pi}{2\\pi}=1\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '3', text: 'ثابت الفتل يساوي عزم العطالة مضروبًا في مربع النبض الخاص', latex: 'k=I_\\Delta\\omega_0^2=0.1(1)^2=\\boxed{0.1\\,\\mathrm{N\\,m\\,rad^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — التسارع الزاوي عند θ = 0.5 rad',
            steps: [
              { step: '1', text: 'نطبق علاقة التسارع الزاوي لنواس الفتل ونستخدم النبض المحسوب', latex: '\\alpha=-\\omega_0^2\\theta=-(1)^2(0.5)=\\boxed{-0.5\\,\\mathrm{rad\\,s^{-2}}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — المسألة العامة (5)، الفقرتان 5 و6 الخاصتان بنواس الفتل، PDF ص 51 (الصفحة المطبوعة 50).',
      },
    ],
  },
];

const methodSection = allTorsionProblemSections.find(({ title }) => title === 'طريقة حل مسائل نواس الفتل');
const problemBank = allTorsionProblemSections.find(({ title }) => title === 'مسائل نواس الفتل');
if (!methodSection || !problemBank) throw new Error('Torsion problem sections are incomplete.');

const problemByTitle = new Map(problemBank.questions.map((question) => [question.title, question]));
const getProblem = (title) => {
  const problem = problemByTitle.get(title);
  if (!problem) throw new Error(`Missing torsion problem: ${title}`);
  return problem;
};

const problemOrdinals = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة'];
const numberProblems = (questions, firstNumber) => questions.map((question, index) => {
  const descriptor = question.title
    .replace(/^المسألة \S+ — /u, '')
    .replace(/^المسألة العامة:\s*/u, 'مسألة عامة — ')
    .replace(/^المسألة الشاملة:\s*/u, 'مسألة شاملة — ');
  return {
    ...question,
    title: `المسألة ${problemOrdinals[firstNumber + index]} — ${descriptor}`,
    answer: question.answer.map((block) => (
      block.type === 'workedCase'
        ? { ...block, title: block.title.replace(/^المطلوب(?=\s+\d)/u, 'الطلب') }
        : block
    )),
  };
});

export const torsionProblemSections = [
  {
    title: 'مسائل الدرس وتطبيقاته',
    questions: numberProblems([
      getProblem('المسألة الأولى — تطبيق الدرس الأول: القرص المتجانس'),
      getProblem('المسألة الثانية — تطبيق الدرس الثاني: ساق وكتلتان نقطيتان'),
      getProblem('المسألة الثالثة — تطبيق الدرس الثالث: الساق وسلك الفتل'),
      getProblem('المسألة الرابعة — تطبيقات الدرس: تغيّر طول السلك وتقسيمه'),
    ], 0),
  },
  {
    title: 'المسائل العامة',
    questions: numberProblems([
      getProblem('المسألة الخامسة — المسألة العامة: الميقاتية'),
      getProblem('المسألة السادسة — المسألة العامة: نواس الفتل'),
    ], 4),
  },
  {
    title: 'المسائل الشاملة',
    questions: numberProblems([
      getProblem('المسألة السابعة — المسألة الشاملة: الفقرة الفتلية'),
      getProblem('المسألة الثامنة — المسألة الشاملة: الفقرة C (نواس الفتل)'),
    ], 6),
  },
  methodSection,
];
