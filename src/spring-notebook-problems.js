const notebookProblemGroups = [
  {
    title: 'تطبيقات نوطة البيان غير المضافة سابقاً',
    questions: [
      {
        title: 'المسألة الثامنة',
        sourceTitle: 'نوطة البيان',
        statement: 'نابض مرن مهمل الكتلة حلقاته متباعدة، ثابت صلابته $k$، نعلّق في نهايته كتلة $m=1\\,\\mathrm{kg}$ فتهتز بدور خاص $T_0=2\\,\\mathrm{s}$. نأخذ $g=10\\,\\mathrm{m\\,s^{-2}}$ و$\\pi^2=10$.',
        statementLatex: 'm=1\\,\\mathrm{kg},\\qquad T_0=2\\,\\mathrm{s},\\qquad g=10\\,\\mathrm{m\\,s^{-2}},\\qquad \\pi^2=10',
        requirements: [
          'احسب ثابت صلابة النابض.',
          'احسب الاستطالة السكونية.',
          'إذا استبدلنا النابض بآخر ثابت صلابته k′=2k، احسب الدور الجديد.',
          'قبل استبدال النابض، إذا بدأ الجسم من المطال الأعظمي الموجب Xₘₐₓ=10 cm، استنتج تابع المطال.',
        ],
        answer: [
          { type: 'data', latex: 'm=1\\,\\mathrm{kg},\\qquad T_0=2\\,\\mathrm{s},\\qquad X_{\\max}=0.1\\,\\mathrm{m},\\qquad \\pi^2=10' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — ثابت صلابة النابض',
            steps: [
              { step: '1', text: 'نحسب النبض الخاص من الدور', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\pi\\,\\mathrm{rad\\,s^{-1}}' },
              { step: '2', text: 'نستخدم علاقة النبض الخاص بكتلة الجسم وثابت النابض', latex: 'k=m\\omega_0^2=1\\times\\pi^2=10\\,\\mathrm{N\\,m^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — الاستطالة السكونية',
            steps: [
              { step: '1', text: 'عند التوازن السكوني يتوازن الثقل مع قوة النابض', latex: 'x_0=\\frac{mg}{k}=\\frac{1\\times10}{10}=1\\,\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — الدور بعد استبدال النابض',
            steps: [
              { step: '1', text: 'نعوض k′=2k في قانون الدور الخاص', latex: 'T_0\\prime=2\\pi\\sqrt{\\frac{m}{2k}}=\\frac{T_0}{\\sqrt{2}}' },
              { step: '2', text: 'نعوض قيمة الدور الأصلي', latex: 'T_0\\prime=\\frac{2}{\\sqrt{2}}=\\sqrt{2}\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — تابع المطال قبل استبدال النابض',
            steps: [
              { step: '1', text: 'نكتب نسبة المطال إلى السعة عند البدء؛ المطال موجب أعظمي والسرعة معدومة', latex: 't=0:\\quad\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=1\\quad\\Rightarrow\\quad\\varphi=0' },
              { step: '2', text: 'نعوض السعة والنبض والطور في الشكل العام', latex: '\\bar{x}=X_{\\max}\\cos(\\omega_0t+\\varphi)=0.1\\cos(\\pi t)\\,\\mathrm{m}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 9.',
      },
      {
        title: 'المسألة التاسعة',
        sourceTitle: 'نوطة البيان',
        statement: 'نقطة مادية كتلتها $m=1\\,\\mathrm{kg}$ تهتز بحركة توافقية بسيطة، سعة اهتزازها $X_{\\max}=10\\,\\mathrm{cm}$ ونبضها الخاص $\\omega_0=\\pi/2\\,\\mathrm{rad\\,s^{-1}}$. يبدأ الزمن عند المطال الأعظمي الموجب، وخذ $\\pi^2=10$.',
        statementLatex: 'm=1\\,\\mathrm{kg},\\qquad X_{\\max}=0.1\\,\\mathrm{m},\\qquad \\omega_0=\\frac{\\pi}{2}\\,\\mathrm{rad\\,s^{-1}},\\qquad \\pi^2=10',
        requirements: [
          'احسب الطاقة الميكانيكية الكلية للهزازة.',
          'احسب تسارع الجسم عند بدء الزمن وشدة قوة الإرجاع حينئذ.',
          'احسب الطاقة الحركية عندما يكون المطال x=0.01 m.',
          'احسب الطاقة الحركية عندما يكون المطال x=Xₘₐₓ/3.',
        ],
        answer: [
          { type: 'data', latex: 'k=m\\omega_0^2=\\frac{\\pi^2}{4}=2.5\\,\\mathrm{N\\,m^{-1}},\\qquad X_{\\max}=0.1\\,\\mathrm{m}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — الطاقة الميكانيكية',
            steps: [
              { step: '1', text: 'نحسب ثابت النابض من الكتلة والنبض', latex: 'k=m\\omega_0^2=1\\times\\frac{\\pi^2}{4}=2.5\\,\\mathrm{N\\,m^{-1}}' },
              { step: '2', text: 'نحسب الطاقة من السعة وثابت النابض', latex: 'E=\\frac12kX_{\\max}^2=\\frac12(2.5)(0.1)^2=1.25\\times10^{-2}\\,\\mathrm{J}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — التسارع وقوة الإرجاع عند البدء',
            steps: [
              { step: '1', text: 'نسبة المطال إلى السعة عند البدء تساوي واحداً', latex: 'x(0)=+X_{\\max}=0.1\\,\\mathrm{m},\\qquad \\frac{x(0)}{X_{\\max}}=1' },
              { step: '2', text: 'نحسب التسارع من العلاقة a=−ω₀²x', latex: 'a(0)=-\\omega_0^2X_{\\max}=-\\frac{\\pi^2}{4}(0.1)=-0.25\\,\\mathrm{m\\,s^{-2}}' },
              { step: '3', text: 'شدة قوة الإرجاع تساوي k|x|', latex: 'F=kX_{\\max}=2.5(0.1)=0.25\\,\\mathrm{N}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — الطاقة الحركية عند x=0.01 m',
            steps: [
              { step: '1', text: 'نحسب نسبة المطال إلى السعة ثم نستخدمها في علاقة الطاقة الحركية', latex: '\\frac{x}{X_{\\max}}=\\frac{0.01}{0.1}=\\frac{1}{10},\\qquad E_k=E\\left[1-\\left(\\frac{x}{X_{\\max}}\\right)^2\\right]=\\frac{99}{100}E=1.2375\\times10^{-2}\\,\\mathrm{J}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — الطاقة الحركية عند x=Xₘₐₓ/3',
            steps: [
              { step: '1', text: 'نحسب نسبة الموضع إلى السعة ثم نعوض في علاقة الطاقة الحركية', latex: '\\frac{x}{X_{\\max}}=\\frac13,\\qquad E_k=E\\left[1-\\left(\\frac{x}{X_{\\max}}\\right)^2\\right]=\\frac89E=\\frac{1}{90}\\,\\mathrm{J}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 13.',
      },
    ],
  },
  {
    title: 'مسائل الدرس',
    questions: [
      {
        title: 'المسألة العاشرة',
        sourceTitle: 'نوطة البيان',
        statement: 'هزازة جيبية انسحابية نابضها ثابت الصلابة $k=10\\,\\mathrm{N\\,m^{-1}}$، وكتلتها $m$ مجهولة. يعطى تابع المطال بالعلاقة $x=0.1\\cos(\\pi t+\\pi/2)\\,\\mathrm{m}$.',
        statementLatex: 'k=10\\,\\mathrm{N\\,m^{-1}},\\qquad \\bar{x}=0.1\\cos\\left(\\pi t+\\frac{\\pi}{2}\\right)\\,\\mathrm{m}',
        requirements: [
          'استنتج ثوابت الحركة والدور الخاص.',
          'احسب كتلة الجسم.',
          'احسب السرعة عند المطال x=6 cm عندما يتحرك الجسم بالاتجاه الموجب.',
          'حدد موضع الجسم وجهة حركته عند بدء الزمن.',
        ],
        answer: [
          { type: 'data', latex: 'X_{\\max}=0.1\\,\\mathrm{m},\\qquad \\omega_0=\\pi\\,\\mathrm{rad\\,s^{-1}},\\qquad k=10\\,\\mathrm{N\\,m^{-1}}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — ثوابت الحركة والدور',
            steps: [
              { step: '1', text: 'بالمطابقة مع الشكل العام', latex: 'X_{\\max}=0.1\\,\\mathrm{m},\\qquad \\omega_0=\\pi\\,\\mathrm{rad\\,s^{-1}},\\qquad \\varphi=\\frac{\\pi}{2}\\,\\mathrm{rad}' },
              { step: '2', text: 'نحسب الدور الخاص', latex: 'T_0=\\frac{2\\pi}{\\omega_0}=2\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — كتلة الجسم',
            steps: [
              { step: '1', text: 'نعزل الكتلة من علاقة النبض الخاص', latex: 'm=\\frac{k}{\\omega_0^2}=\\frac{10}{\\pi^2}=1\\,\\mathrm{kg}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — السرعة عند x=6 cm',
            steps: [
              { step: '1', text: 'نحسب نسبة الموضع إلى السعة ثم السرعة؛ نأخذ الإشارة الموجبة لاتجاه الحركة', latex: '\\frac{x}{X_{\\max}}=\\frac{0.06}{0.1}=\\frac35,\\qquad v=+\\omega_0X_{\\max}\\sqrt{1-\\left(\\frac{x}{X_{\\max}}\\right)^2}=8\\pi\\times10^{-2}\\,\\mathrm{m\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — الموضع وجهة الحركة عند البدء',
            steps: [
              { step: '1', text: 'نحسب نسبة الموضع إلى السعة عند بدء الزمن', latex: '\\frac{x(0)}{X_{\\max}}=\\cos\\left(\\frac{\\pi}{2}\\right)=0\\quad\\Rightarrow\\quad x(0)=0\\,\\mathrm{m}' },
              { step: '2', text: 'إشارة السرعة الابتدائية سالبة، لذلك يبدأ الجسم من مركز الاهتزاز متجهاً نحو المحور السالب', latex: 'v(0)=-0.1\\pi\\sin\\left(\\frac{\\pi}{2}\\right)=-0.1\\pi\\,\\mathrm{m\\,s^{-1}}<0' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 20.',
      },
      {
        title: 'المسألة الحادية عشرة',
        sourceTitle: 'نوطة البيان',
        statement: 'يبين الرسم تغير الطاقة الكامنة المرونية مع مطال هزازة توافقية بسيطة كتلتها $m=0.4\\,\\mathrm{kg}$. من الرسم: الطاقة الميكانيكية الكلية $E=0.05\\,\\mathrm{J}$ وسعة الحركة $X_{\\max}=10\\,\\mathrm{cm}$.',
        statementLatex: 'm=0.4\\,\\mathrm{kg},\\qquad E=0.05\\,\\mathrm{J},\\qquad X_{\\max}=0.1\\,\\mathrm{m}',
        requirements: [
          'استنتج ثابت صلابة النابض.',
          'احسب الدور الخاص للحركة.',
          'احسب السرعة عند المرور في مركز الاهتزاز.',
        ],
        answer: [
          { type: 'data', latex: 'm=0.4\\,\\mathrm{kg},\\qquad E=5\\times10^{-2}\\,\\mathrm{J},\\qquad X_{\\max}=10\\,\\mathrm{cm}=0.1\\,\\mathrm{m}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — ثابت صلابة النابض',
            steps: [
              { step: '1', text: 'نستخدم الطاقة الميكانيكية عند السعة العظمى', latex: 'E=\\frac12kX_{\\max}^2\\quad\\Rightarrow\\quad k=\\frac{2E}{X_{\\max}^2}' },
              { step: '2', text: 'نعوض قيم الطاقة والسعة', latex: 'k=\\frac{2(0.05)}{(0.1)^2}=10\\,\\mathrm{N\\,m^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — الدور الخاص',
            steps: [
              { step: '1', text: 'نعوض الكتلة وثابت النابض في قانون الدور', latex: 'T_0=2\\pi\\sqrt{\\frac{m}{k}}=2\\pi\\sqrt{\\frac{0.4}{10}}=0.4\\pi\\approx1.26\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — السرعة عند مركز الاهتزاز',
            steps: [
              { step: '1', text: 'عند مركز الاهتزاز x/Xₘₐₓ=0، فتكون الطاقة الكامنة صفراً والطاقة الحركية مساوية للطاقة الكلية', latex: '\\frac{x}{X_{\\max}}=0,\\qquad E_k=E=\\frac12mv^2\\quad\\Rightarrow\\quad v=\\sqrt{\\frac{2E}{m}}=0.5\\,\\mathrm{m\\,s^{-1}}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 21.',
      },
      {
        title: 'المسألة الثانية عشرة',
        sourceTitle: 'نوطة البيان',
        statement: 'يهتز جسم كتلته $m=1\\,\\mathrm{kg}$، فينجز $10$ هزات خلال $8\\,\\mathrm{s}$ ويرسم قطعة مستقيمة طولها $24\\,\\mathrm{cm}$. احسب الاستطالة السكونية، والسرعة العظمى، والتسارع عند $x=10\\,\\mathrm{cm}$، ثم الطاقة الكامنة والحركية عند $x=-4\\,\\mathrm{cm}$. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$ و$\\pi^2=10$.',
        statementLatex: 'm=1\\,\\mathrm{kg},\\qquad N=10,\\qquad t=8\\,\\mathrm{s},\\qquad L=24\\,\\mathrm{cm},\\qquad g=10\\,\\mathrm{m\\,s^{-2}},\\qquad \\pi^2=10',
        requirements: [
          'استنتج الاستطالة السكونية للنابض.',
          'احسب السرعة العظمى.',
          'احسب التسارع عند المطال x=10 cm.',
          'احسب الطاقة الكامنة المرونية والطاقة الحركية عند x=−4 cm.',
        ],
        answer: [
          { type: 'data', latex: 'T_0=\\frac{8}{10}=0.8\\,\\mathrm{s},\\qquad X_{\\max}=\\frac{24}{2}\\,\\mathrm{cm}=0.12\\,\\mathrm{m},\\qquad \\omega_0=\\frac{2\\pi}{0.8}=\\frac{5\\pi}{2}\\,\\mathrm{rad\\,s^{-1}}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — الاستطالة السكونية',
            steps: [
              { step: '1', text: 'نحسب ثابت النابض من الدور والكتلة', latex: 'k=m\\omega_0^2=\\left(\\frac{5\\pi}{2}\\right)^2=62.5\\,\\mathrm{N\\,m^{-1}}' },
              { step: '2', text: 'نطبق شرط التوازن السكوني', latex: 'x_0=\\frac{mg}{k}=\\frac{1\\times10}{62.5}=0.16\\,\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — السرعة العظمى',
            steps: [
              { step: '1', text: 'السرعة العظمى تساوي النبض مضروباً في السعة', latex: 'v_{\\max}=\\omega_0X_{\\max}=\\frac{5\\pi}{2}(0.12)=0.3\\pi\\,\\mathrm{m\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — التسارع عند x=10 cm',
            steps: [
              { step: '1', text: 'نحسب نسبة الموضع إلى السعة ثم نستخدم a=−ω₀²x', latex: '\\frac{x}{X_{\\max}}=\\frac{10}{12}=\\frac56,\\qquad a=-\\omega_0^2X_{\\max}\\left(\\frac{x}{X_{\\max}}\\right)=-6.25\\,\\mathrm{m\\,s^{-2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — الطاقتان عند x=−4 cm',
            steps: [
              { step: '1', text: 'نحسب نسبة الموضع إلى السعة ثم الطاقة الكامنة المرونية', latex: '\\frac{x}{X_{\\max}}=\\frac{-4}{12}=-\\frac13,\\qquad E_p=E\\left(\\frac{x}{X_{\\max}}\\right)^2=0.05\\,\\mathrm{J}' },
              { step: '2', text: 'نحسب الطاقة الكلية ثم نطرح الطاقة الكامنة لإيجاد الحركية', latex: 'E=\\frac12kX_{\\max}^2=0.45\\,\\mathrm{J},\\qquad E_k=E-E_p=0.4\\,\\mathrm{J}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 22–23.',
      },
      {
        title: 'المسألة الثالثة عشرة',
        sourceTitle: 'نوطة البيان',
        statement: 'نابض ثابت صلابته $k=16\\,\\mathrm{N\\,m^{-1}}$ يحمل كرة تهتز بدور خاص $T_0=1\\,\\mathrm{s}$ وسعة $X_{\\max}=0.1\\,\\mathrm{m}$. عند بدء الزمن يكون المطال $X_{\\max}/2$ والجسم يتحرك بالاتجاه السالب.',
        statementLatex: 'k=16\\,\\mathrm{N\\,m^{-1}},\\qquad T_0=1\\,\\mathrm{s},\\qquad X_{\\max}=0.1\\,\\mathrm{m},\\qquad x(0)=\\frac{X_{\\max}}{2},\\quad v(0)<0',
        requirements: [
          'استنتج تابع المطال انطلاقاً من شكله العام.',
          'عين لحظتي المرور الأولى والثالثة بمركز الاهتزاز.',
          'احسب شدة قوة الإرجاع عند x=+0.1 m.',
          'احسب كتلة الكرة.',
        ],
        answer: [
          { type: 'data', latex: 'k=16\\,\\mathrm{N\\,m^{-1}},\\qquad T_0=1\\,\\mathrm{s},\\qquad X_{\\max}=0.1\\,\\mathrm{m},\\qquad \\omega_0=2\\pi\\,\\mathrm{rad\\,s^{-1}}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تابع المطال',
            steps: [
              { step: '1', text: 'نقسم شرط الموضع عند البدء على السعة، ثم نستخدم إشارة السرعة لاختيار الربع الصحيح للطور', latex: 'x(0)=X_{\\max}\\cos\\varphi=\\frac{X_{\\max}}{2}\\quad\\Rightarrow\\quad\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=\\frac12,\\qquad v(0)=-\\omega_0X_{\\max}\\sin\\varphi<0\\quad\\Rightarrow\\quad\\sin\\varphi>0\\quad\\Rightarrow\\quad\\varphi=\\frac{\\pi}{3}' },
              { step: '2', text: 'نعوض الثوابت في تابع المطال', latex: '\\bar{x}=0.1\\cos\\left(2\\pi t+\\frac{\\pi}{3}\\right)\\,\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — المرور الأول والثالث بمركز الاهتزاز',
            steps: [
              { step: '1', text: 'عند المركز تكون نسبة الموضع إلى السعة صفراً؛ المرور الأول يقابل الزاوية π/2', latex: '\\frac{x(t_1)}{X_{\\max}}=\\cos(2\\pi t_1+\\frac{\\pi}{3})=0\\quad\\Rightarrow\\quad 2\\pi t_1+\\frac{\\pi}{3}=\\frac{\\pi}{2}\\quad\\Rightarrow\\quad t_1=\\frac{1}{12}\\,\\mathrm{s}' },
              { step: '2', text: 'المرور الثالث يقابل الزاوية π/2+2π', latex: '\\frac{x(t_3)}{X_{\\max}}=\\cos(2\\pi t_3+\\frac{\\pi}{3})=0\\quad\\Rightarrow\\quad 2\\pi t_3+\\frac{\\pi}{3}=\\frac{\\pi}{2}+2\\pi\\quad\\Rightarrow\\quad t_3=\\frac{13}{12}\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — شدة قوة الإرجاع',
            steps: [
              { step: '1', text: 'نحسب الشدة من F=k|x|', latex: 'F=16|0.1|=1.6\\,\\mathrm{N}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — كتلة الكرة',
            steps: [
              { step: '1', text: 'نعزل الكتلة من قانون الدور الخاص', latex: 'm=\\frac{kT_0^2}{4\\pi^2}=\\frac{16}{4\\pi^2}=0.4\\,\\mathrm{kg}\\quad(\\pi^2=10)' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 23–24.',
      },
    ],
  },
  {
    title: 'المسائل العامة',
    questions: [
      {
        title: 'المسألة الرابعة عشرة',
        sourceTitle: 'نوطة البيان',
        statement: 'هزازة توافقية بسيطة كتلتها $m=0.1\\,\\mathrm{kg}$ وثابت صلابة نابضها $k=10\\,\\mathrm{N\\,m^{-1}}$. عند بدء الزمن تكون في مركز الاهتزاز $x=0$ وتتحرك بسرعة $v=-3\\,\\mathrm{m\\,s^{-1}}$.',
        statementLatex: 'm=0.1\\,\\mathrm{kg},\\qquad k=10\\,\\mathrm{N\\,m^{-1}},\\qquad x(0)=0,\\qquad v(0)=-3\\,\\mathrm{m\\,s^{-1}}',
        requirements: [
          'احسب نبض الحركة.',
          'استنتج تابع المطال.',
          'احسب شدة قوة الإرجاع عند x=3 cm.',
        ],
        answer: [
          { type: 'data', latex: 'm=0.1\\,\\mathrm{kg},\\qquad k=10\\,\\mathrm{N\\,m^{-1}},\\qquad x(0)=0,\\qquad v(0)=-3\\,\\mathrm{m\\,s^{-1}}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — نبض الحركة',
            steps: [
              { step: '1', text: 'نحسب النبض من الكتلة وثابت النابض', latex: '\\omega_0=\\sqrt{\\frac{k}{m}}=\\sqrt{\\frac{10}{0.1}}=10\\,\\mathrm{rad\\,s^{-1}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — تابع المطال',
            steps: [
              { step: '1', text: 'عند مركز الاهتزاز تكون السرعة عظمى، ومنها نستنتج السعة', latex: 'v_{\\max}=\\omega_0X_{\\max}\\quad\\Rightarrow\\quad X_{\\max}=\\frac{3}{10}=0.3\\,\\mathrm{m}' },
              { step: '2', text: 'من x(0)=0 نحسب cosφ، ثم تحدد إشارة السرعة جهة الطور', latex: 'x(0)=X_{\\max}\\cos\\varphi=0\\quad\\Rightarrow\\quad\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=0,\\qquad v(0)=-\\omega_0X_{\\max}\\sin\\varphi<0\\quad\\Rightarrow\\quad\\sin\\varphi>0\\quad\\Rightarrow\\quad\\varphi=\\frac{\\pi}{2}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — قوة الإرجاع عند x=3 cm',
            steps: [
              { step: '1', text: 'نحسب نسبة الموضع إلى السعة ثم شدة قوة الإرجاع', latex: '\\frac{x}{X_{\\max}}=\\frac{0.03}{0.3}=\\frac{1}{10},\\qquad F=k|x|=0.3\\,\\mathrm{N}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 24–25.',
      },
      {
        title: 'المسألة الخامسة عشرة',
        sourceTitle: 'نوطة البيان',
        statement: 'نقطة مادية كتلتها $m=0.5\\,\\mathrm{kg}$ تهتز بنابض شاقولي بدور $T_0=4\\,\\mathrm{s}$ وسعة $X_{\\max}=8\\,\\mathrm{cm}$. عند بدء الزمن يكون مطلها $X_{\\max}/2$ وتتحرك بالاتجاه السالب.',
        statementLatex: 'm=0.5\\,\\mathrm{kg},\\qquad T_0=4\\,\\mathrm{s},\\qquad X_{\\max}=0.08\\,\\mathrm{m},\\qquad x(0)=\\frac{X_{\\max}}{2},\\quad v(0)<0',
        requirements: [
          'استنتج تابع المطال بعد تعيين ثوابت الحركة.',
          'عين لحظتي المرور الأولى والثالثة بمركز الاهتزاز.',
          'عين موضعي القوة المحصلة العظمى والمنعدمة، واحسب القوة العظمى.',
          'احسب ثابت صلابة النابض، وبيّن هل يتغير باستبدال الكتلة.',
          'احسب الكتلة التي تجعل الدور الخاص 1 s.',
        ],
        answer: [
          { type: 'data', latex: 'm=0.5\\,\\mathrm{kg},\\qquad T_0=4\\,\\mathrm{s},\\qquad X_{\\max}=0.08\\,\\mathrm{m},\\qquad \\omega_0=\\frac{\\pi}{2}\\,\\mathrm{rad\\,s^{-1}}' },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — تابع المطال',
            steps: [
              { step: '1', text: 'نقسم شرط الموضع عند البدء على السعة، ثم نستخدم إشارة السرعة لاختيار الربع الصحيح للطور', latex: 'x(0)=X_{\\max}\\cos\\varphi=\\frac{X_{\\max}}{2}\\quad\\Rightarrow\\quad\\frac{x(0)}{X_{\\max}}=\\cos\\varphi=\\frac12,\\qquad v(0)=-\\omega_0X_{\\max}\\sin\\varphi<0\\quad\\Rightarrow\\quad\\sin\\varphi>0\\quad\\Rightarrow\\quad\\varphi=\\frac{\\pi}{3}' },
              { step: '2', text: 'نعوض السعة والنبض والطور الابتدائي', latex: '\\bar{x}=0.08\\cos\\left(\\frac{\\pi}{2}t+\\frac{\\pi}{3}\\right)\\,\\mathrm{m}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — المرور الأول والثالث بمركز الاهتزاز',
            steps: [
              { step: '1', text: 'عند المركز تكون نسبة الموضع إلى السعة صفراً؛ المرور الأول يقابل الزاوية π/2', latex: '\\frac{x(t_1)}{X_{\\max}}=\\cos\\left(\\frac{\\pi}{2}t_1+\\frac{\\pi}{3}\\right)=0\\quad\\Rightarrow\\quad\\frac{\\pi}{2}t_1+\\frac{\\pi}{3}=\\frac{\\pi}{2}\\quad\\Rightarrow\\quad t_1=\\frac13\\,\\mathrm{s}' },
              { step: '2', text: 'المرور الثالث يقابل الزاوية π/2+2π', latex: '\\frac{x(t_3)}{X_{\\max}}=\\cos\\left(\\frac{\\pi}{2}t_3+\\frac{\\pi}{3}\\right)=0\\quad\\Rightarrow\\quad\\frac{\\pi}{2}t_3+\\frac{\\pi}{3}=\\frac{\\pi}{2}+2\\pi\\quad\\Rightarrow\\quad t_3=\\frac{13}{3}\\,\\mathrm{s}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — شدة القوة المحصلة',
            steps: [
              { step: '1', text: 'تبلغ شدة القوة العظمى عند المطالين الطرفيين حيث |x|/Xₘₐₓ=1، وتنعدم عند المركز حيث x/Xₘₐₓ=0', latex: '\\frac{x}{X_{\\max}}=\\pm1\\Rightarrow|F|_{\\max}=kX_{\\max},\\qquad \\frac{x}{X_{\\max}}=0\\Rightarrow F=0' },
              { step: '2', text: 'نحسب القوة العظمى من mω₀²Xₘₐₓ', latex: 'F_{\\max}=m\\omega_0^2X_{\\max}=0.5\\left(\\frac{\\pi}{2}\\right)^2(0.08)=0.1\\,\\mathrm{N}\\quad(\\pi^2=10)' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — ثابت النابض واستقلاله عن الكتلة',
            steps: [
              { step: '1', text: 'من الدور نحسب النبض، ثم نحسب ثابت النابض من الكتلة والنبض', latex: '\\omega_0=\\frac{2\\pi}{T_0}=\\frac{\\pi}{2},\\qquad k=m\\omega_0^2=0.5\\left(\\frac{\\pi}{2}\\right)^2=1.25\\,\\mathrm{N\\,m^{-1}}' },
              { step: '2', text: 'ثابت الصلابة خاص بالنابض ولا يتغير بتغيير الكتلة المعلقة' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — الكتلة اللازمة لدور 1 s',
            steps: [
              { step: '1', text: 'نعزل الكتلة من قانون الدور ونعوض قيمة k', latex: 'm\\prime=\\frac{k(T_0\\prime)^2}{4\\pi^2}=\\frac{1.25(1)^2}{4\\pi^2}=\\frac{1}{32}\\,\\mathrm{kg}=0.03125\\,\\mathrm{kg}' },
            ],
          },
        ],
        sources: 'دفتر البيان فيزياء 26 بوت مكتبتي.pdf، ص 25–26.',
      },
    ],
  },
];

export const springNotebookProblemSections = [
  {
    title: 'المسائل',
    questions: notebookProblemGroups.flatMap(({ questions }) => questions),
  },
];
