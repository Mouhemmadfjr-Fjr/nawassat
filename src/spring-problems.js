export const springProblemSections = [
  {
    title: 'المسائل',
    questions: [
      {
        title: 'المسألة الأولى',
        sourceTitle: 'تطبيق (1)',
        statement: 'نواس مرن ثابت صلابة نابضه $k=50\\,\\mathrm{N\\,m^{-1}}$ ويحمل جسماً صلباً كتلته $m=2\\,\\mathrm{kg}$.',
        statementLatex: 'k=50\\,\\mathrm{N\\,m^{-1}},\\qquad m=2\\,\\mathrm{kg}',
        requirements: [
          'احسب الدور الخاص للنواس وتواتر الاهتزاز ونبضه الخاص.',
          'إذا استبدلنا الكتلة المعلقة بكتلة أخرى m′=9m، احسب الدور الخاص الجديد.',
          'احسب قوة الإرجاع عند نقطة يكون فيها المطال x=2 cm.',
        ],
        answer: [
          {
            type: 'data',
            latex: '\\begin{aligned}k&=50\\,\\mathrm{N\\,m^{-1}},\\qquad m&=2\\,\\mathrm{kg}\\\\\\pi^2&=10,\\qquad m\\prime&=9m,\\qquad x&=2\\,\\mathrm{cm}=2\\times10^{-2}\\,\\mathrm{m}\\end{aligned}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — حساب الدور الخاص والتواتر والنبض الخاص',
            steps: [
              { step: '1', text: 'قانون الدور الخاص للنواس المرن', latex: 'T_0=2\\pi\\sqrt{\\frac{m}{k}}' },
              { step: '2', text: 'بالتعويض عن الكتلة وثابت صلابة النابض', latex: 'T_0=2\\pi\\sqrt{\\frac{2\\,\\mathrm{kg}}{50\\,\\mathrm{N\\,m^{-1}}}}' },
              { step: '3', text: 'نبسط الكسر والجذر، فنحصل على الدور الخاص', latex: 'T_0=2\\pi\\sqrt{\\frac{1}{25}}=\\frac{2\\pi}{5}\\,\\mathrm{s}' },
              { step: '4', text: 'قانون التواتر: هو مقلوب الدور الخاص', latex: 'f_0=\\frac{1}{T_0}' },
              { step: '5', text: 'نعوض قيمة الدور الخاص ثم نحسب التواتر', latex: 'f_0=\\frac{1}{\\frac{2\\pi}{5}}=\\frac{5}{2\\pi}\\,\\mathrm{Hz}' },
              { step: '6', text: 'قانون النبض الخاص', latex: '\\omega_0=\\frac{2\\pi}{T_0}' },
              { step: '7', text: 'نعوض قيمة الدور الخاص ثم نحسب النبض', latex: '\\omega_0=\\frac{2\\pi}{\\frac{2\\pi}{5}}=5\\,\\mathrm{rad\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — الدور بعد استبدال الكتلة',
            steps: [
              { step: '1', text: 'الكتلة الجديدة تساوي تسعة أمثال الكتلة الأولى', latex: 'm\\prime=9m' },
              { step: '2', text: 'نحسب الكتلة الجديدة', latex: 'm\\prime=9\\times2=18\\,\\mathrm{kg}' },
              { step: '3', text: 'نعوض في قانون الدور الخاص', latex: 'T_0\\prime=2\\pi\\sqrt{\\frac{m\\prime}{k}}=2\\pi\\sqrt{\\frac{9m}{k}}' },
              { step: '4', text: 'نخرج العامل 3 من الجذر ونقارن بالدور الأصلي', latex: 'T_0\\prime=3\\left(2\\pi\\sqrt{\\frac{m}{k}}\\right)=3T_0' },
              { step: '5', text: 'نعوض قيمة الدور الأصلي ونحسب الدور الجديد', latex: 'T_0\\prime=3\\times\\frac{2\\pi}{5}=\\frac{6\\pi}{5}\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — قوة الإرجاع عند مطال 2 cm',
            steps: [
              { step: '1', text: 'التحويل من السنتيمتر إلى المتر: كل 1 m يساوي 100 cm', latex: '2\\,\\mathrm{cm}=\\frac{2}{100}\\,\\mathrm{m}=2\\times10^{-2}\\,\\mathrm{m}' },
              { step: '2', text: 'قانون قوة الإرجاع', latex: '\\bar{F}=-k\\bar{x}' },
              { step: '3', text: 'نعوض قيمة ثابت الصلابة والمطال بعد تحويله إلى المتر', latex: '\\bar{F}=-50\\,\\mathrm{N\\,m^{-1}}\\times2\\times10^{-2}\\,\\mathrm{m}=-1\\,\\mathrm{N}' },
              { step: '4', text: 'الإشارة السالبة تعني أن قوة الإرجاع باتجاه المحور السالب', latex: '\\boxed{\\bar{F}=-1\\,\\mathrm{N}}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 9.',
      },
      {
        title: 'المسألة الثانية',
        sourceTitle: 'تطبيق (3)',
        statement: 'هزازة جيبية انسحابية تحمل جسماً كتلته $m=100\\,\\mathrm{g}$. نُسحب الجسم نحو الأسفل ونتركه دون سرعة ابتدائية فيرسم قطعة مستقيمة طولها $L=10\\,\\mathrm{cm}$ بتواتر $f_0=5\\,\\mathrm{Hz}$.',
        statementLatex: 'm=100\\,\\mathrm{g}=10^{-1}\\,\\mathrm{kg},\\qquad L=10\\,\\mathrm{cm},\\qquad f_0=5\\,\\mathrm{Hz}',
        requirements: [
          'استنتج تابع المطال انطلاقاً من شكله العام، علماً أن الجسم كان في المطال الأعظمي الموجب ساكناً لحظة بدء الزمن.',
          'احسب ثابت صلابة النابض.',
        ],
        answer: [
          { type: 'data', latex: '\\begin{gathered}m=100\\,\\mathrm{g}=10^{-1}\\,\\mathrm{kg},\\qquad f_0=5\\,\\mathrm{Hz}\\\\L=10\\,\\mathrm{cm},\\qquad \\pi^2=10,\\qquad X_{\\max}=\\frac{L}{2}\\end{gathered}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تابع المطال',
            steps: [
              { step: '1', text: 'التحويل من السنتيمتر إلى المتر لتعيين سعة الاهتزاز', latex: 'X_{\\max}=\\frac{L}{2}=\\frac{10\\,\\mathrm{cm}}{2}=5\\,\\mathrm{cm}=5\\times10^{-2}\\,\\mathrm{m}' },
              { step: '2', text: 'النبض الخاص بدلالة التواتر', latex: '\\omega_0=2\\pi f_0=2\\pi(5)=10\\pi\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '3', text: 'عند اللحظة t=0 كان الجسم في المطال الأعظمي الموجب', latex: 'X_{\\max}=X_{\\max}\\cos\\varphi\\quad\\Rightarrow\\quad\\cos\\varphi=1\\quad\\Rightarrow\\quad\\varphi=0' },
              { step: '4', text: 'نعوض السعة والنبض والطور الابتدائي في الشكل العام', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\varphi)=5\\times10^{-2}\\cos(10\\pi t)\\quad\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — ثابت صلابة النابض',
            steps: [
              { step: '1', text: 'علاقة النبض الخاص بثابت الصلابة والكتلة', latex: '\\omega_0^2=\\frac{k}{m}\\quad\\Rightarrow\\quad k=m\\omega_0^2' },
              { step: '2', text: 'التعويض بالكتلة والنبض الخاص', latex: 'k=10^{-1}(10\\pi)^2=10^{-1}(100\\pi^2)=10^{-1}(100)(10)=100\\,\\mathrm{N\\,m^{-1}}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 11.',
      },
      {
        title: 'المسألة الثالثة',
        sourceTitle: 'تطبيق (4)',
        statement: 'هزازة توافقية بسيطة كانت في اللحظة $t=0$ في المطال الأعظمي السالب وسعة اهتزازها $X_{\\max}=10\\,\\mathrm{cm}$، وكانت ساكنة آنياً. اهتزت بدور خاص $T_0=8\\,\\mathrm{s}$.',
        statementLatex: 'X_{\\max}=10\\,\\mathrm{cm}=10^{-1}\\,\\mathrm{m},\\qquad T_0=8\\,\\mathrm{s},\\qquad \\pi^2=10',
        requirements: [
          'استنتج تابع المطال انطلاقاً من الشكل العام.',
          'استنتج تابع السرعة وتابع التسارع.',
        ],
        answer: [
          { type: 'data', latex: 'X_{\\max}=10^{-1}\\,\\mathrm{m},\\qquad T_0=8\\,\\mathrm{s},\\qquad t=0:\\ \\bar{x}=-X_{\\max}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تابع المطال',
            steps: [
              { step: '1', text: 'النبض الخاص بدلالة الدور', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{2\\pi}{8}=\\frac{\\pi}{4}\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '2', text: 'نعوض شروط البدء في الشكل العام للمطال', latex: '-X_{\\max}=X_{\\max}\\cos\\varphi\\quad\\Rightarrow\\quad\\cos\\varphi=-1\\quad\\Rightarrow\\quad\\varphi=\\pi\\,\\mathrm{rad}' },
              { step: '3', text: 'تابع المطال النهائي', latex: '\\bar{x}=0.1\\cos\\left(\\frac{\\pi}{4}t+\\pi\\right)\\quad\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تابعا السرعة والتسارع',
            steps: [
              { step: '1', text: 'تابع السرعة هو مشتق تابع المطال', latex: '\\bar{v}=\\frac{d\\bar{x}}{dt}=-\\frac{\\pi}{4}(0.1)\\sin\\left(\\frac{\\pi}{4}t+\\pi\\right)=-\\frac{\\pi}{40}\\sin\\left(\\frac{\\pi}{4}t+\\pi\\right)\\quad\\mathrm{m\\,s^{-1}}' },
              { step: '2', text: 'تابع التسارع هو مشتق تابع السرعة أو المشتق الثاني للمطال', latex: '\\bar{a}=\\frac{d\\bar{v}}{dt}=-\\left(\\frac{\\pi}{4}\\right)^2(0.1)\\cos\\left(\\frac{\\pi}{4}t+\\pi\\right)=-\\frac{1}{16}\\cos\\left(\\frac{\\pi}{4}t+\\pi\\right)\\quad\\mathrm{m\\,s^{-2}}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 11.',
      },
      {
        title: 'المسألة الرابعة',
        sourceTitle: 'تطبيق (5)',
        statement: 'نابض مرن مهمل الكتلة، حلقاته متباعدة ثابت صلابته $k$، نعلق في نهايته جسم كتلته $m=1\\,\\mathrm{kg}$. يُعطى تابع مطاله بالصيغة $\\bar{x}=0.4\\cos(20t)$.',
        statementLatex: 'm=1\\,\\mathrm{kg},\\qquad \\bar{x}=0.4\\cos(20t)\\quad\\mathrm{m}',
        requirements: [
          'أوجد سعة الاهتزاز ودور الحركة وتواترها.',
          'أوجد ثابت صلابة النابض والاستطالة السكونية.',
          'أوجد تابع السرعة وتابع التسارع.',
          'حدد موضع الجسم عند t=0 وعند t=π/60 s.',
        ],
        answer: [
          { type: 'data', latex: '\\bar{x}=0.4\\cos(20t)\\quad\\mathrm{m},\\qquad m=1\\,\\mathrm{kg},\\qquad g=10\\,\\mathrm{m\\,s^{-2}}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — سعة الاهتزاز والدور والتواتر',
            steps: [
              { step: '1', text: 'المطال الأعظمي', latex: 'X_{\\max}=0.4\\,\\mathrm{m}' },
              { step: '2', text: 'النبض الخاص', latex: '\\omega_0=20\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '3', text: 'الدور الخاص', latex: 'T_0=\\frac{2\\pi}{\\omega_0}=\\frac{2\\pi}{20}=\\frac{\\pi}{10}\\,\\mathrm{s}' },
              { step: '4', text: 'التواتر الخاص', latex: 'f_0=\\frac{1}{T_0}=\\frac{10}{\\pi}\\,\\mathrm{Hz}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — ثابت الصلابة والاستطالة السكونية',
            steps: [
              { step: '1', text: 'حساب ثابت الصلابة', latex: 'k=m\\omega_0^2=1(20)^2=400\\,\\mathrm{N\\,m^{-1}}' },
              { step: '2', text: 'حساب الاستطالة السكونية', latex: 'x_0=\\frac{mg}{k}=\\frac{1\\times10}{400}=\\frac{1}{40}\\,\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — تابعا السرعة والتسارع',
            steps: [
              { step: '1', text: 'مشتق المطال يعطينا تابع السرعة', latex: '\\bar{v}=\\frac{d\\bar{x}}{dt}=-8\\sin(20t)\\quad\\mathrm{m\\,s^{-1}}' },
              { step: '2', text: 'مشتق السرعة يعطينا تابع التسارع', latex: '\\bar{a}=\\frac{d\\bar{v}}{dt}=-160\\cos(20t)\\quad\\mathrm{m\\,s^{-2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — موضع الجسم عند الزمنين المحددين',
            steps: [
              { step: '1', text: 'عند لحظة بدء الزمن يكون الجسم عند المطال الأعظمي الموجب', latex: 't=0:\\quad\\frac{\\bar{x}}{X_{\\max}}=\\cos(0)=1\\quad\\Rightarrow\\quad\\bar{x}=X_{\\max}=0.4\\,\\mathrm{m}' },
              { step: '2', text: 'نحسب نسبة المطال إلى السعة عند اللحظة المعطاة', latex: 't=\\frac{\\pi}{60}\\,\\mathrm{s}:\\quad\\frac{\\bar{x}}{X_{\\max}}=\\cos\\left(20\\times\\frac{\\pi}{60}\\right)=\\cos\\left(\\frac{\\pi}{3}\\right)=\\frac12' },
              { step: '3', text: 'بما أن cos(π/3)=1/2، يكون المطال', latex: '\\bar{x}=0.4\\times\\frac{1}{2}=0.2\\,\\mathrm{m}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 13.',
      },
      {
        title: 'المسألة الخامسة',
        sourceTitle: 'تطبيق (7)',
        statement: 'يمثل الخط البياني المجاور تابع المطال لنواس مرن. يظهر أن $X_{\\max}=5\\,\\mathrm{cm}$ وأن $T_0/4=1/2\\,\\mathrm{s}$.',
        statementLatex: 'X_{\\max}=5\\,\\mathrm{cm}=5\\times10^{-2}\\,\\mathrm{m},\\qquad \\frac{T_0}{4}=\\frac12\\,\\mathrm{s}',
        requirements: [
          'اذكر ما الذي يمثله الخط البياني.',
          'عين شروط البدء واستنتج تابع المطال انطلاقاً من الشكل العام.',
          'عين زمن مرور الجسم بوضع التوازن للمرة الأولى.',
        ],
        answer: [
          { type: 'data', latex: 'X_{\\max}=5\\times10^{-2}\\,\\mathrm{m},\\qquad \\frac{T_0}{4}=\\frac12\\,\\mathrm{s}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — مدلول الخط البياني',
            steps: [
              { step: '1', text: 'المنحنى يمثل تغير مطال النواس المرن بدلالة الزمن', latex: '\\bar{x}=f(t)' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — شروط البدء وتابع المطال',
            steps: [
              { step: '1', text: 'من الرسم عند t=0 يكون الجسم في المطال الموجب الأعظمي وسرعته معدومة', latex: 't=0:\\quad\\bar{x}=+X_{\\max}=5\\times10^{-2}\\,\\mathrm{m},\\qquad \\bar{v}=0' },
              { step: '2', text: 'نقرأ من الرسم ربع الدور ونستنتج الدور الخاص', latex: '\\frac{T_0}{4}=\\frac12\\,\\mathrm{s}\\quad\\Rightarrow\\quad T_0=2\\,\\mathrm{s}' },
              { step: '3', text: 'نحسب النبض الخاص', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{2\\pi}{2}=\\pi\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '4', text: 'نحدد الطور الابتدائي من نسبة الموضع إلى السعة عند البدء', latex: '\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=1\\quad\\Rightarrow\\quad\\varphi=0' },
              { step: '5', text: 'نعوض الثوابت في الشكل العام لتابع المطال', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\varphi)=5\\times10^{-2}\\cos(\\pi t)\\quad\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — زمن المرور الأول بمركز التوازن',
            steps: [
              { step: '1', text: 'عند مركز التوازن تكون نسبة المطال إلى السعة صفراً؛ يبدأ الجسم عند النسبة +1 ويمر بالمركز بعد ربع دور', latex: '\\frac{x}{X_{\\max}}=\\cos(\\omega_0t),\\qquad \\frac{x(t_1)}{X_{\\max}}=0\\quad\\Rightarrow\\quad t_1=\\frac{T_0}{4}=\\frac{2}{4}=\\frac12\\,\\mathrm{s}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf — ص 15.',
      },
      {
        title: 'المسألة السادسة',
        sourceTitle: 'المسألة الشاملة رقم «1» — النواس المرن',
        statement: 'هزازة توافقية بسيطة مؤلفة من نقطة مادية كتلتها $m=0.1\\,\\mathrm{kg}$ معلقة بنابض مرن مهمل الكتلة، حلقاته متباعدة، تهتز بدور خاص $T_0=1\\,\\mathrm{s}$ وبسعة اهتزاز $X_{\\max}=16\\,\\mathrm{cm}$. بُرِز مبدأ الزمن عند وجود النقطة المادية في المطال الأعظمي الموجب.',
        statementLatex: 'm=0.1\\,\\mathrm{kg},\\qquad T_0=1\\,\\mathrm{s},\\qquad X_{\\max}=16\\,\\mathrm{cm}=16\\times10^{-2}\\,\\mathrm{m}',
        requirements: [
          'استنتج التابع الزمني للمطال انطلاقاً من شكله العام.',
          'عين الزمن اللازم لانتقال النقطة المادية من المطال الأعظمي الموجب إلى المطال الأعظمي السالب.',
          'عين لحظة المرور الأول وحظة المرور الثاني بالنقطة المادية في مركز الاهتزاز.',
          'احسب قيمة السرعة العظمى للواحدة المادية.',
          'احسب قيمة كمية الحركة العظمى للنقطة المادية.',
          'احسب سرعة النقطة المادية عند مرورها في المطال x=14 cm.',
          'احسب قيمة ثابت صلابة النابض.',
          'احسب مقدار الاستطالة السكونية للنابض.',
          'احسب قوة الإرجاع عند المطال x=5 cm.',
          'احسب تسارع النقطة المادية عند المطال x=5 cm.',
          'احسب الطاقة الميكانيكية للهزازة.',
          'احسب الطاقة الحركية عند المطال x=10 cm.',
          'احسب الكتلة التي تجعل الدور الخاص يساوي 2 s.',
        ],
        answer: [
          { type: 'data', latex: 'm=0.1\\,\\mathrm{kg},\\qquad T_0=1\\,\\mathrm{s},\\qquad X_{\\max}=16\\times10^{-2}\\,\\mathrm{m},\\qquad \\pi^2=10' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تابع المطال',
            steps: [
              { step: '1', text: 'النبض الخاص بدلالة الدور', latex: '\\omega_0=\\frac{2\\pi}{T_0}=2\\pi\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '2', text: 'نحدد الطور الابتدائي من نسبة الموضع إلى السعة عند البدء', latex: 't=0:\\quad\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=1\\quad\\Rightarrow\\quad\\varphi=0' },
              { step: '3', text: 'تابع المطال', latex: '\\bar{x}=16\\times10^{-2}\\cos(2\\pi t)\\quad\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — زمن الانتقال بين المطالين الأعظميين',
            steps: [
              { step: '1', text: 'زمن الانتقال من المطال الموجب إلى المطال السالب', latex: '\\Delta t=\\frac{T_0}{2}=\\frac12\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — المرور الأول والثاني بمركز الاهتزاز',
            steps: [
              { step: '1', text: 'عند المركز تكون x/Xₘₐₓ=0، أي cos(ω₀t)=0؛ نأخذ المرورين الأول والثاني بعد البدء من الطرف الموجب', latex: '\\frac{x}{X_{\\max}}=\\cos(\\omega_0t)=0\\quad\\Rightarrow\\quad t_1=\\frac{T_0}{4}=\\frac14\\,\\mathrm{s},\\qquad t_2=\\frac{3T_0}{4}=\\frac34\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — السرعة العظمى',
            steps: [
              { step: '1', text: 'نستخدم علاقة السرعة العظمى في النواس المرن', latex: 'v_{\\max}=\\omega_0X_{\\max}=2\\pi(16\\times10^{-2})=32\\pi\\times10^{-2}\\,\\mathrm{m\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — كمية الحركة العظمى',
            steps: [
              { step: '1', text: 'قانون كمية الحركة العظمى', latex: 'p_{\\max}=mv_{\\max}' },
              { step: '2', text: 'نعوض الكتلة والسرعة العظمى', latex: 'p_{\\max}=0.1(32\\pi\\times10^{-2})=32\\pi\\times10^{-3}\\,\\mathrm{kg\\,m\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 6 — السرعة عند المطال 14 cm',
            steps: [
              { step: '1', text: 'نحول المطال المعطى إلى المتر', latex: 'x=14\\,\\mathrm{cm}=14\\times10^{-2}\\,\\mathrm{m}' },
              { step: '2', text: 'نحسب نسبة الموضع إلى السعة ثم نعوض في علاقة السرعة', latex: '\\frac{x}{X_{\\max}}=\\frac{14}{16}=\\frac78,\\qquad v=\\omega_0X_{\\max}\\sqrt{1-\\left(\\frac{x}{X_{\\max}}\\right)^2}=4\\pi\\sqrt{15}\\times10^{-2}\\,\\mathrm{m\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 7 — ثابت صلابة النابض',
            steps: [
              { step: '1', text: 'نحسب ثابت الصلابة من الكتلة والنبض الخاص', latex: 'k=m\\omega_0^2=10^{-1}(2\\pi)^2=10^{-1}(4\\pi^2)=10^{-1}(40)=4\\,\\mathrm{N\\,m^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 8 — الاستطالة السكونية',
            steps: [
              { step: '1', text: 'نستخدم شرط توازن الجسم المعلق', latex: 'x_0=\\frac{mg}{k}=\\frac{10^{-1}(10)}{4}=\\frac14\\,\\mathrm{m}=25\\,\\mathrm{cm}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 9 — قوة الإرجاع عند x=5 cm',
            steps: [
              { step: '1', text: 'نحول المطال إلى المتر ونبين نسبته إلى السعة', latex: 'x=5\\,\\mathrm{cm}=5\\times10^{-2}\\,\\mathrm{m},\\qquad \\frac{x}{X_{\\max}}=\\frac{5}{16}' },
              { step: '2', text: 'قوة الإرجاع عند هذا المطال', latex: '\\bar F=-kx=-4(5\\times10^{-2})=-2\\times10^{-1}\\,\\mathrm{N}\\quad\\Rightarrow\\quad |\\bar F|=0.2\\,\\mathrm{N}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 10 — التسارع عند x=5 cm',
            steps: [
              { step: '1', text: 'نطبق علاقة التسارع عند المطال المعطى', latex: '\\bar a=-\\omega_0^2x=-4\\pi^2(5\\times10^{-2})=-2\\,\\mathrm{m\\,s^{-2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 11 — الطاقة الميكانيكية',
            steps: [
              { step: '1', text: 'نحسب الطاقة الميكانيكية من السعة وثابت الصلابة', latex: 'E=\\frac12kX_{\\max}^2=\\frac12(4)(16\\times10^{-2})^2=512\\times10^{-4}\\,\\mathrm{J}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 12 — الطاقة الحركية عند x=10 cm',
            steps: [
              { step: '1', text: 'نحول المطال إلى المتر ونحسب نسبته إلى السعة', latex: 'x=10\\,\\mathrm{cm}=10\\times10^{-2}\\,\\mathrm{m},\\qquad \\frac{x}{X_{\\max}}=\\frac{10}{16}=\\frac58' },
              { step: '2', text: 'نحسب الطاقة الحركية بطرح الطاقة الكامنة من الطاقة الكلية', latex: 'E_k=E-E_p=\\frac12k(X_{\\max}^2-x^2)=\\frac12(4)[(16\\times10^{-2})^2-(10\\times10^{-2})^2]=312\\times10^{-4}\\,\\mathrm{J}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 13 — الكتلة اللازمة لدور خاص 2 s',
            steps: [
              { step: '1', text: 'نعزل الكتلة من قانون الدور الخاص', latex: 'T_0=2\\pi\\sqrt{\\frac{m}{k}}\\quad\\Rightarrow\\quad T_0^2=4\\pi^2\\frac{m}{k}\\quad\\Rightarrow\\quad m=\\frac{kT_0^2}{4\\pi^2}' },
              { step: '2', text: 'التعويض بقيمة الصلابة والدور المطلوب', latex: 'm=\\frac{4(2)^2}{4\\pi^2}=\\frac{16}{4(10)}=0.4\\,\\mathrm{kg}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'مسائل أ.أنس أحمد مكتبتي 2024.pdf — المسألة رقم 1، PDF ص 2–3 (الصفحتان المطبوعتان 1–2).',
      },
      {
        title: 'المسألة السابعة',
        sourceTitle: 'السؤال البياني للطاقة الميكانيكية',
        statement: 'يبين الخط البياني الطاقة الميكانيكية لنواس مرن والطاقة الكامنة للجملة بدلالة المطال، ويُطلب استنتاج سعة الحركة وثابت صلابة النابض وحساب الطاقة الحركية عند $x=0$ وعند $x=-2\\,\\mathrm{cm}$.',
        statementLatex: 'E_k=E_t-E_p,\\qquad E_t=\\frac12kX_{\\max}^2,\\qquad E_p=\\frac12kx^2',
        requirements: [
          'استنتج سعة الحركة من الخط البياني.',
          'احسب ثابت صلابة النابض.',
          'احسب الطاقة الحركية عند المطال x=0.',
          'احسب الطاقة الحركية عند المطال x=-2 cm.',
        ],
        answer: [
          { type: 'data', latex: 'E_t=2\\times10^{-4}\\,\\mathrm{J},\\qquad X_{\\max}=2\\,\\mathrm{cm}=2\\times10^{-2}\\,\\mathrm{m}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — سعة الحركة',
            steps: [
              { step: '1', text: 'من المنحنى تبلغ الطاقة الكامنة الطاقة الميكانيكية عند طرفي الحركة؛ ويقع المطال الطرفي عند ±2 cm', latex: 'X_{\\max}=2\\,\\mathrm{cm}=2\\times10^{-2}\\,\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — ثابت صلابة النابض',
            steps: [
              { step: '1', text: 'من الرسم الطاقة الكلية تساوي 2×10⁻⁴ J، ونستخدم علاقة الطاقة عند المطال الأعظمي', latex: 'E_t=\\frac12kX_{\\max}^2\\quad\\Rightarrow\\quad k=\\frac{2E_t}{X_{\\max}^2}' },
              { step: '2', text: 'نعوض قيمة الطاقة والسعة المقروءتين من الرسم', latex: 'k=\\frac{2(2\\times10^{-4})}{(2\\times10^{-2})^2}=1\\,\\mathrm{N\\,m^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — الطاقة الحركية عند x=0',
            steps: [
              { step: '1', text: 'عند مركز الاهتزاز تكون نسبة الموضع إلى السعة صفراً وتنعدم الطاقة الكامنة المرونية', latex: '\\frac{x}{X_{\\max}}=0:\\quad E_p=0\\quad\\Rightarrow\\quad E_k=E_t=2\\times10^{-4}\\,\\mathrm{J}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — الطاقة الحركية عند x=-2 cm',
            steps: [
              { step: '1', text: 'نحول المطال إلى المتر ونبين نسبته إلى السعة', latex: 'x=-2\\,\\mathrm{cm}=-2\\times10^{-2}\\,\\mathrm{m},\\qquad \\frac{x}{X_{\\max}}=\\frac{-2}{2}=-1' },
              { step: '2', text: 'عند المطال الأعظمي تكون الطاقة الحركية معدومة', latex: 'E_k=E_t-E_p=E_t-\\frac12kX_{\\max}^2=0\\,\\mathrm{J}' },
            ],
          },
          { type: 'notes', text: '' },
        ],
        sources: 'مسائل أ.أنس أحمد مكتبتي 2024.pdf — ص 27.',
      },
    ],
  },
];
