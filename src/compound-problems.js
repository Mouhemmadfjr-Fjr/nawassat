export const compoundProblemSections = [
  {
    title: 'مسائل النواس الثقلي المركب',
    questions: [
      {
        title: 'ساق متجانسة وكتلة نقطية',
        sourceTitle: 'تطبيق على عزم العطالة والطاقة',
        problemDiagram: 'rod-point-mass',
        statement: 'ساق متجانسة كتلتها $\\frac{2}{5}\\,\\mathrm{kg}$ وطولها $\\frac{6}{5}\\,\\mathrm{m}$ تتأرجح حول محور أفقي عند طرفها العلوي. ثبتت كتلة نقطية مقدارها $\\frac{3}{10}\\,\\mathrm{kg}$ على بعد $\\frac{4}{5}\\,\\mathrm{m}$ من المحور. أُزيحت الجملة إلى $\\frac{\\pi}{3}\\,\\mathrm{rad}$ ثم أُطلقت من السكون. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$.',
        statementLatex: 'M=\\frac{2}{5}\\,\\mathrm{kg},\\quad L=\\frac{6}{5}\\,\\mathrm{m},\\quad m\\prime=\\frac{3}{10}\\,\\mathrm{kg},\\quad r\\prime=\\frac{4}{5}\\,\\mathrm{m},\\quad g=10\\,\\mathrm{m\\,s^{-2}}',
        requirements: [
          'احسب كتلة الجملة، وبعد مركز عطالتها عن المحور، وعزم عطالتها حوله.',
          'استنتج الدور الخاص للسعات الصغيرة والطول المكافئ للنواس البسيط.',
          'احسب السرعة الزاوية وسرعة الكتلة النقطية عند مرور الجملة بوضع التوازن.',
        ],
        answer: [
          { type: 'data', latex: '\\begin{aligned}m&=\\frac{7}{10}\\,\\mathrm{kg}\\\\d&=\\frac{24}{35}\\,\\mathrm{m}\\\\I_\\Delta&=\\frac{48}{125}\\,\\mathrm{kg\\,m^2}\\end{aligned}' },
          {
            type: 'workedCase',
            title: 'كتلة الجملة ومركز العطالة وعزم العطالة',
            steps: [
              { step: '1', text: 'القانون: نجمع الكتل، ونحسب مركز العطالة بمتوسط موزون للمواضع، ثم نجمع عزمي الساق والكتلة النقطية. مركز الساق يبعد L/2 عن المحور.', latex: '\\begin{aligned}m&=M+m\\prime\\\\d&=\\frac{M(L/2)+m\\prime r\\prime}{m}\\\\I_\\Delta&=\\frac13ML^2+m\\prime r\\prime^2\\end{aligned}' },
              { step: '2', text: 'التعويض: نحوّل المعطيات العشرية إلى كسور ونضعها في القوانين السابقة.', latex: '\\begin{aligned}m&=\\frac25+\\frac3{10}\\\\d&=\\frac{\\frac25\\frac35+\\frac3{10}\\frac45}{\\frac25+\\frac3{10}}\\\\I_\\Delta&=\\frac13\\frac25\\left(\\frac65\\right)^2+\\frac3{10}\\left(\\frac45\\right)^2\\end{aligned}' },
              { step: '3', text: 'الاختزال: نجمع البسوط ونبسط كل كسر إلى أبسط صورة.', latex: '\\begin{aligned}m&=\\frac7{10}\\\\d&=\\frac{\\frac6{25}+\\frac6{25}}{\\frac7{10}}=\\frac{12}{25}\\times\\frac{10}{7}=\\frac{24}{35}\\\\I_\\Delta&=\\frac{24}{125}+\\frac{24}{125}=\\frac{48}{125}\\end{aligned}' },
              { step: '4', text: 'الناتج النهائي للكتلة وبعد مركز العطالة وعزم العطالة.', latex: '\\begin{aligned}&\\boxed{m=\\frac{7}{10}\\,\\mathrm{kg}}\\\\&\\boxed{d=\\frac{24}{35}\\,\\mathrm{m}}\\\\&\\boxed{I_\\Delta=\\frac{48}{125}\\,\\mathrm{kg\\,m^2}}\\end{aligned}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'الدور الخاص والطول المكافئ',
            steps: [
              { step: '1', text: 'القانون: دور النواس المركب للسعات الصغيرة. ولإيجاد الطول المكافئ نساوي دور النواس البسيط بدور المركب؛ بمساواة صيغتي T² وإلغاء العامل المشترك 4π²/g نحصل على L_eq=I/(md).', latex: '\\begin{aligned}T_0&=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}\\\\\\frac{4\\pi^2L_{eq}}{g}&=\\frac{4\\pi^2I_\\Delta}{mgd}\\Rightarrow L_{eq}=\\frac{I_\\Delta}{md}\\end{aligned}' },
              { step: '2', text: 'التعويض: نستخدم القيم الكسرية المحسوبة للكتلة وعزم العطالة وبعد مركز العطالة.', latex: '\\begin{aligned}T_0&=2\\pi\\sqrt{\\frac{\\frac{48}{125}}{\\frac7{10}(10)(\\frac{24}{35})}}\\\\L_{eq}&=\\frac{\\frac{48}{125}}{\\frac7{10}\\frac{24}{35}}\\end{aligned}' },
              { step: '3', text: 'الاختزال: نبسط ما تحت الجذر ونختزل كسر الطول المكافئ.', latex: '\\begin{aligned}T_0&=2\\pi\\sqrt{\\frac2{25}}\\\\L_{eq}&=\\frac{48}{125}\\times\\frac{25}{12}=\\frac45\\end{aligned}' },
              { step: '4', text: 'الناتج الدقيق دون تقريب عشري.', latex: '\\begin{aligned}&\\boxed{T_0=\\frac{2\\pi\\sqrt2}{5}\\,\\mathrm{s}}\\\\&\\boxed{L_{eq}=\\frac45\\,\\mathrm{m}}\\end{aligned}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'السرعتان عند وضع التوازن',
            steps: [
              { step: '1', text: 'القانون: من انحفاظ الطاقة، نقصان طاقة الوضع بين زاوية التحرير والشاقول يساوي طاقة الحركة الدورانية عند الشاقول. تبدأ الجملة من السكون ونختار الشاقول مرجعاً لطاقة الوضع.', latex: 'mgd(1-\\cos\\theta_0)=\\frac12I_\\Delta\\omega^2' },
              { step: '2', text: 'التعويض: نضع m=7/10 kg وd=24/35 m وIΔ=48/125 kg·m² وθ₀=π/3؛ كما أن cos(π/3)=1/2.', latex: '\\frac7{10}(10)\\frac{24}{35}\\left(1-\\frac12\\right)=\\frac12\\frac{48}{125}\\omega^2' },
              { step: '3', text: 'الاختزال: الطرف الأيسر يساوي 12/5 J. بحل المعادلة من أجل ω² نحصل على 25/2 rad²/s².', latex: '\\frac{12}{5}=\\frac{24}{125}\\omega^2\\Rightarrow\\omega^2=\\frac{12}{5}\\frac{125}{24}=\\frac{25}{2}' },
              { step: '4', text: 'الناتج: نأخذ الجذر الموجب لمقدار السرعة. وللسرعة الخطية نستخدم v=ωr لأن النقطة تدور حول محور ثابت، ونأخذ بعدها r′=4/5 m لا بعد مركز العطالة.', latex: '\\begin{aligned}&\\boxed{\\omega=\\frac{5\\sqrt2}{2}\\,\\mathrm{rad\\,s^{-1}}}\\\\v_{m\\prime}&=\\frac{5\\sqrt2}{2}\\frac45=\\boxed{2\\sqrt2\\,\\mathrm{m\\,s^{-1}}}\\end{aligned}' },
            ],
          },
        ],
      },
      {
        title: 'ساق خفيفة تحمل كتلتين',
        sourceTitle: 'تطبيق على مركز العطالة والحركة عند السعات الكبيرة',
        problemDiagram: 'two-masses-on-rod',
        statement: 'ساق خفيفة طولها $\\frac65\\,\\mathrm{m}$ تحمل كتلتين نقطيتين: $\\frac3{10}\\,\\mathrm{kg}$ على بعد $\\frac25\\,\\mathrm{m}$ من محور أفقي عند طرفها، و$\\frac15\\,\\mathrm{kg}$ عند الطرف الآخر. أطلقت من السكون عند زاوية $\\frac45\\,\\mathrm{rad}$. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$.',
        statementLatex: 'm_1=\\frac3{10}\\,\\mathrm{kg},\\quad r_1=\\frac25\\,\\mathrm{m},\\quad m_2=\\frac15\\,\\mathrm{kg},\\quad r_2=\\frac65\\,\\mathrm{m}',
        requirements: [
          'احسب كتلة الجملة وبعد مركز عطالتها وعزم عطالتها حول المحور.',
          'احسب الدور الخاص للسعات الصغيرة والطول المكافئ.',
          'احسب السرعة الزاوية عند الشاقول وسرعتي الكتلتين في تلك اللحظة.',
        ],
        answer: [
          { type: 'data', latex: 'm=\\frac12\\,\\mathrm{kg},\\qquad d=\\frac{18}{25}\\,\\mathrm{m},\\qquad I_\\Delta=\\frac{42}{125}\\,\\mathrm{kg\\,m^2}' },
          {
            type: 'workedCase',
            title: 'خواص الجملة',
            steps: [
              { step: '1', text: 'القانون: كتلة الجملة مجموع الكتل، ومركز العطالة متوسط موزون للمسافات، وعزم العطالة مجموع mᵢrᵢ² لأن الساق مهملة الكتلة.', latex: 'm=m_1+m_2,\\qquad d=\\frac{m_1r_1+m_2r_2}{m},\\qquad I_\\Delta=m_1r_1^2+m_2r_2^2' },
              { step: '2', text: 'التعويض: نعوض بالكتل والأبعاد مكتوبةً كسوراً.', latex: 'm=\\frac3{10}+\\frac15,\\qquad d=\\frac{\\frac3{10}\\frac25+\\frac15\\frac65}{\\frac3{10}+\\frac15},\\qquad I_\\Delta=\\frac3{10}\\left(\\frac25\\right)^2+\\frac15\\left(\\frac65\\right)^2' },
              { step: '3', text: 'الاختزال: نجمع الكتل أولاً، ثم نبسط كسر مركز العطالة ومجموع عزمي العطالة.', latex: 'm=\\frac12,\\qquad d=\\frac{\\frac3{25}+\\frac6{25}}{\\frac12}=\\frac9{25}\\times2=\\frac{18}{25},\\qquad I_\\Delta=\\frac6{125}+\\frac{36}{125}=\\frac{42}{125}' },
              { step: '4', text: 'الناتج النهائي لكتلة الجملة ومركز عطالتها وعزم عطالتها.', latex: '\\boxed{m=\\frac12\\,\\mathrm{kg}},\\qquad \\boxed{d=\\frac{18}{25}\\,\\mathrm{m}},\\qquad \\boxed{I_\\Delta=\\frac{42}{125}\\,\\mathrm{kg\\,m^2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'الدور والطول المكافئ',
            steps: [
              { step: '1', text: 'القانون: نستخدم علاقة دور النواس المركب. وللطول المكافئ نساوي مربع دور النواس البسيط بمربع دور المركب، ثم نختزل العامل 4π²/g فنحصل على L_eq=I/(md).', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}},\\qquad \\frac{4\\pi^2L_{eq}}{g}=\\frac{4\\pi^2I_\\Delta}{mgd}\\Rightarrow L_{eq}=\\frac{I_\\Delta}{md}' },
              { step: '2', text: 'التعويض بالقيم الكسرية المحسوبة.', latex: 'T_0=2\\pi\\sqrt{\\frac{\\frac{42}{125}}{\\frac12(10)(\\frac{18}{25})}},\\qquad L_{eq}=\\frac{\\frac{42}{125}}{\\frac12\\frac{18}{25}}' },
              { step: '3', text: 'الاختزال: نبسط كسر ما تحت الجذر ثم كسر الطول المكافئ.', latex: 'T_0=2\\pi\\sqrt{\\frac7{75}},\\qquad L_{eq}=\\frac{42}{125}\\times\\frac{25}{9}=\\frac{14}{15}' },
              { step: '4', text: 'الناتج الدقيق دون تقريب عشري.', latex: '\\boxed{T_0=2\\pi\\sqrt{\\frac7{75}}\\,\\mathrm{s}},\\qquad \\boxed{L_{eq}=\\frac{14}{15}\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'الحركة عند مرور الجملة بالشاقول',
            steps: [
              { step: '1', text: 'القانون: بانحفاظ الطاقة، انخفاض طاقة الوضع يساوي طاقة الحركة الدورانية عند الشاقول. وبعد إيجاد ω، نحسب سرعة كل كتلة من v=ωr لأن الجملة تدور حول محور ثابت.', latex: 'mgd(1-\\cos\\theta_0)=\\frac12I_\\Delta\\omega^2,\\qquad v_i=\\omega r_i' },
              { step: '2', text: 'التعويض: نضع القيم الكسرية والسعة θ₀=4/5 rad في قانون الطاقة.', latex: '\\frac12\\frac{42}{125}\\omega^2=\\frac12(10)\\frac{18}{25}\\left(1-\\cos\\frac45\\right)' },
              { step: '3', text: 'الاختزال: نحل معادلة الطاقة من أجل مربع السرعة الزاوية، ثم نضرب ω في بعد كل كتلة عن المحور.', latex: '\\omega^2=\\frac{150}{7}\\left(1-\\cos\\frac45\\right),\\qquad v_1=\\frac25\\omega,\\qquad v_2=\\frac65\\omega' },
              { step: '4', text: 'الناتج الدقيق؛ أبقينا دالة cos(4/5) كما هي لأن قيمتها ليست كسراً منتهياً.', latex: '\\boxed{\\omega=\\sqrt{\\frac{150}{7}\\left(1-\\cos\\frac45\\right)}\\,\\mathrm{rad\\,s^{-1}}},\\quad \\boxed{v_1=\\frac25\\sqrt{\\frac{150}{7}\\left(1-\\cos\\frac45\\right)}\\,\\mathrm{m\\,s^{-1}}},\\quad \\boxed{v_2=\\frac65\\sqrt{\\frac{150}{7}\\left(1-\\cos\\frac45\\right)}\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
        ],
      },
      {
        title: 'حلقة معلقة من نقطة على محيطها',
        sourceTitle: 'تطبيق على مبرهنة المحاور المتوازية',
        problemDiagram: 'ring-rim-pivot',
        statement: 'حلقة رفيعة كتلتها $\\frac{2}{25}\\,\\mathrm{kg}$ ونصف قطرها $\\frac{3}{20}\\,\\mathrm{m}$ تتأرجح في مستوى رأسي حول محور أفقي يمر بنقطة من محيطها. اعتبر $g=10\\,\\mathrm{m\\,s^{-2}}$.',
        statementLatex: 'M=\\frac{2}{25}\\,\\mathrm{kg},\\qquad R=\\frac{3}{20}\\,\\mathrm{m},\\qquad I_C=MR^2',
        requirements: [
          'احسب عزم عطالة الحلقة حول محور التعليق.',
          'استنتج دورها الخاص للسعات الصغيرة والطول المكافئ.',
        ],
        answer: [
          { type: 'data', latex: 'I_\\Delta=\\frac9{2500}\\,\\mathrm{kg\\,m^2},\\qquad d=R=\\frac3{20}\\,\\mathrm{m}' },
          {
            type: 'workedCase',
            title: 'عزم العطالة حول المحور',
            steps: [
              { step: '1', text: 'القانون: نستخدم مبرهنة المحاور المتوازية لأن محور التعليق يبعد R عن محور مركز الحلقة؛ ولأن I_C=MR² يصبح عزم التعليق 2MR². كما أن مركز العطالة يبعد R عن نقطة التعليق.', latex: 'I_\\Delta=I_C+MR^2=2MR^2,\\qquad d=R' },
              { step: '2', text: 'التعويض بنصف القطر والكتلة على صورة كسور.', latex: 'I_\\Delta=2\\frac2{25}\\left(\\frac3{20}\\right)^2,\\qquad d=\\frac3{20}\\,\\mathrm{m}' },
              { step: '3', text: 'الاختزال: نربع نصف القطر ثم نختزل حاصل الضرب.', latex: 'I_\\Delta=\\frac4{25}\\frac9{400}=\\frac{36}{10000}=\\frac9{2500}\\,\\mathrm{kg\\,m^2}' },
              { step: '4', text: 'الناتج النهائي لعزم العطالة وبعد مركز العطالة عن المحور.', latex: '\\boxed{I_\\Delta=\\frac9{2500}\\,\\mathrm{kg\\,m^2}},\\qquad \\boxed{d=\\frac3{20}\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'الدور والطول المكافئ',
            steps: [
              { step: '1', text: 'القانون: نستخدم دور النواس المركب. بالتعويض عن IΔ=2MR² وd=R نحصل على T₀=2π√(2R/g). وبمساواة دور النواس البسيط بدور المركب ينتج L_eq=IΔ/(Md)=2R.', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{Mgd}}=2\\pi\\sqrt{\\frac{2R}{g}},\\qquad L_{eq}=\\frac{I_\\Delta}{Md}=2R' },
              { step: '2', text: 'التعويض بنصف القطر R=3/20 m وتسارع الجاذبية g=10 m/s².', latex: 'T_0=2\\pi\\sqrt{\\frac{2(\\frac3{20})}{10}},\\qquad L_{eq}=2\\frac3{20}' },
              { step: '3', text: 'الاختزال: نبسط ما تحت الجذر ثم نختزل الطول.', latex: 'T_0=2\\pi\\sqrt{\\frac3{100}}=\\frac{\\pi\\sqrt3}{5},\\qquad L_{eq}=\\frac3{10}' },
              { step: '4', text: 'الناتج الدقيق دون تقريب عشري.', latex: '\\boxed{T_0=\\frac{\\pi\\sqrt3}{5}\\,\\mathrm{s}},\\qquad \\boxed{L_{eq}=\\frac3{10}\\,\\mathrm{m}}' },
            ],
          },
        ],
      },
      {
        title: 'كتلتان على طرفي ساق خفيفة',
        sourceTitle: 'تطبيق على موضع مركز العطالة وتأثير السعة',
        problemDiagram: 'asymmetric-center-pivot',
        statement: 'ساق خفيفة طولها $\\frac65\\,\\mathrm{m}$ تحمل كتلتين $\\frac15\\,\\mathrm{kg}$ و$\\frac35\\,\\mathrm{kg}$ عند طرفيها، وتتأرجح حول محور أفقي يمر بمنتصفها. أطلقت من السكون عند زاوية $\\frac{\\pi}{3}$. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$.',
        statementLatex: 'L=\\frac65\\,\\mathrm{m},\\qquad m_1=\\frac15\\,\\mathrm{kg},\\qquad m_2=\\frac35\\,\\mathrm{kg},\\qquad r_1=r_2=L/2',
        requirements: [
          'حدد كتلة الجملة وبعد مركز عطالتها وعزم عطالتها حول المحور.',
          'احسب الدور الخاص للسعات الصغيرة والطول المكافئ، ثم احسب الدور التقريبي عند سعة $\\frac35\\,\\mathrm{rad}$.',
          'احسب السرعة الزاوية وسرعة مركز العطالة عند المرور بوضع التوازن.',
        ],
        answer: [
          { type: 'data', latex: 'm=\\frac45\\,\\mathrm{kg},\\qquad d=\\frac3{10}\\,\\mathrm{m},\\qquad I_\\Delta=\\frac{36}{125}\\,\\mathrm{kg\\,m^2}' },
          {
            type: 'workedCase',
            title: 'الكتلة ومركز العطالة وعزم العطالة',
            steps: [
              { step: '1', text: 'القانون: الكتلة هي مجموع الكتلتين. نختار جهة الكتلة الأكبر موجبة لحساب مركز العطالة؛ لذلك نطرح عزمي الكتلتين الكتليين حول المنتصف. عزم العطالة مجموع mᵢrᵢ².', latex: 'm=m_1+m_2,\\qquad d=\\frac{(m_2-m_1)(L/2)}{m},\\qquad I_\\Delta=(m_1+m_2)\\left(\\frac L2\\right)^2' },
              { step: '2', text: 'التعويض بالقيم الكسرية، حيث يبعد كل طرف نصف طول الساق عن المحور.', latex: 'm=\\frac15+\\frac35,\\qquad d=\\frac{(\\frac35-\\frac15)(\\frac35)}{\\frac15+\\frac35},\\qquad I_\\Delta=(\\frac15+\\frac35)(\\frac35)^2' },
              { step: '3', text: 'الاختزال: نحسب الكتلة أولاً، ثم نبسط كسر مركز العطالة وعزم العطالة.', latex: 'm=\\frac45,\\qquad d=\\frac{\\frac25\\frac35}{\\frac45}=\\frac6{25}\\frac54=\\frac3{10},\\qquad I_\\Delta=\\frac45\\frac9{25}=\\frac{36}{125}' },
              { step: '4', text: 'الناتج النهائي لكتلة الجملة وبعد مركز عطالتها وعزم عطالتها.', latex: '\\boxed{m=\\frac45\\,\\mathrm{kg}},\\qquad \\boxed{d=\\frac3{10}\\,\\mathrm{m}},\\qquad \\boxed{I_\\Delta=\\frac{36}{125}\\,\\mathrm{kg\\,m^2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'الدور والطول المكافئ',
            steps: [
              { step: '1', text: 'القانون: نستخدم دور النواس المركب. وبمساواة صيغة دوره بصيغة دور النواس البسيط ينتج L_eq=I/(md). ثم نستخدم علاقة تصحيح الدور عند السعة المحدودة.', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}},\\qquad L_{eq}=\\frac{I_\\Delta}{md},\\qquad T\\prime\\approx T_0\\left(1+\\frac{\\theta_{\\max}^2}{16}\\right)' },
              { step: '2', text: 'التعويض بالقيم الكسرية وبالسعة θmax=3/5 rad.', latex: 'T_0=2\\pi\\sqrt{\\frac{\\frac{36}{125}}{\\frac45(10)(\\frac3{10})}},\\qquad L_{eq}=\\frac{\\frac{36}{125}}{\\frac45\\frac3{10}},\\qquad T\\prime\\approx T_0\\left(1+\\frac{(\\frac35)^2}{16}\\right)' },
              { step: '3', text: 'الاختزال: نبسط الجذر وكسر الطول، ثم نختزل عامل تصحيح السعة إلى 409/400.', latex: 'T_0=2\\pi\\sqrt{\\frac3{25}},\\qquad L_{eq}=\\frac35,\\qquad 1+\\frac9{400}=\\frac{409}{400}' },
              { step: '4', text: 'الناتج الدقيق؛ لا نحوّل الجذور إلى تقريبات عشرية.', latex: '\\boxed{T_0=\\frac{2\\pi\\sqrt3}{5}\\,\\mathrm{s}},\\qquad \\boxed{L_{eq}=\\frac35\\,\\mathrm{m}},\\qquad \\boxed{T\\prime\\approx\\frac{409\\pi\\sqrt3}{1000}\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'السرعة عند وضع التوازن',
            steps: [
              { step: '1', text: 'القانون: نحفظ الطاقة بين التحرير من السكون والشاقول؛ وبعد إيجاد ω، سرعة مركز العطالة تساوي ωd لأنه يبعد d عن محور الدوران.', latex: 'mgd(1-\\cos\\theta_0)=\\frac12I_\\Delta\\omega^2,\\qquad v_C=\\omega d' },
              { step: '2', text: 'التعويض: θ₀=π/3 ولذلك cos θ₀=1/2؛ نعوض كتلة الجملة وبعد المركز وعزم العطالة بكسورها.', latex: '\\frac45(10)\\frac3{10}\\left(1-\\frac12\\right)=\\frac12\\frac{36}{125}\\omega^2,\\qquad v_C=\\omega\\frac3{10}' },
              { step: '3', text: 'الاختزال: طاقة الوضع المفقودة تساوي 6/5 J، ومن معادلة الطاقة نجد ω²=25/3.', latex: '\\frac65=\\frac{18}{125}\\omega^2\\Rightarrow\\omega^2=\\frac65\\frac{125}{18}=\\frac{25}{3}' },
              { step: '4', text: 'الناتج الدقيق للسرعة الزاوية وسرعة مركز العطالة.', latex: '\\boxed{\\omega=\\frac{5\\sqrt3}{3}\\,\\mathrm{rad\\,s^{-1}}},\\qquad \\boxed{v_C=\\frac{5\\sqrt3}{3}\\frac3{10}=\\frac{\\sqrt3}{2}\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
        ],
      },
      {
        title: 'قرص متجانس مع محورين مختلفين',
        sourceTitle: 'تطبيق على القرص المركب والطول المكافئ',
        problemDiagram: 'disk-axis-comparison',
        statement: 'قرص متجانس كتلته $\\frac3{10}\\,\\mathrm{kg}$ ونصف قطره $\\frac15\\,\\mathrm{m}$. في الحالة الأولى يدور كنواس مركب حول محور مماس لمحيطه، وفي الحالة الثانية تثبت كتلة نقطية مساوية لكتلته على المحيط ويدور القرص حول محور يمر بمركزه. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$.',
        statementLatex: 'M=\\frac3{10}\\,\\mathrm{kg},\\qquad R=\\frac15\\,\\mathrm{m},\\qquad I_C=\\frac12MR^2',
        requirements: [
          'للحالة الأولى احسب عزم العطالة والدور الخاص والطول المكافئ.',
          'للحالة الثانية احسب كتلة الجملة وبعد مركز عطالتها وعزم عطالتها ودورها الخاص.',
          'إذا أطلقت الجملة الثانية من السكون عند زاوية $\\frac45\\,\\mathrm{rad}$، احسب سرعتها الزاوية عند الشاقول.',
        ],
        answer: [
          { type: 'data', latex: 'I_{\\Delta,1}=\\frac9{500}\\,\\mathrm{kg\\,m^2},\\qquad T_{0,1}=\\frac{\\pi\\sqrt3}{5}\\,\\mathrm{s},\\qquad L_{eq,1}=\\frac3{10}\\,\\mathrm{m}' },
          {
            type: 'workedCase',
            title: 'القرص حول محور مماس للمحيط',
            steps: [
              { step: '1', text: 'القانون: بمبرهنة المحاور المتوازية IΔ=IC+MR²، ومع IC=MR²/2 نحصل على IΔ=3MR²/2. وبالتعويض في علاقة الدور مع d=R ينتج T₀=2π√(3R/2g)، ومن مساواة الدورين يكون Leq=IΔ/(MR)=3R/2.', latex: 'I_{\\Delta,1}=\\frac32MR^2,\\qquad d_1=R,\\qquad T_{0,1}=2\\pi\\sqrt{\\frac{3R}{2g}},\\qquad L_{eq,1}=\\frac32R' },
              { step: '2', text: 'التعويض: نضع M=3/10 kg وR=1/5 m وg=10 m/s².', latex: 'I_{\\Delta,1}=\\frac32\\frac3{10}\\left(\\frac15\\right)^2,\\qquad T_{0,1}=2\\pi\\sqrt{\\frac{3(\\frac15)}{2(10)}},\\qquad L_{eq,1}=\\frac32\\frac15' },
              { step: '3', text: 'الاختزال: نبسط حاصل ضرب عزم العطالة، ومقدار ما تحت الجذر، والطول.', latex: 'I_{\\Delta,1}=\\frac9{500},\\qquad T_{0,1}=2\\pi\\sqrt{\\frac3{100}}=\\frac{\\pi\\sqrt3}{5},\\qquad L_{eq,1}=\\frac3{10}' },
              { step: '4', text: 'الناتج النهائي للحالة الأولى.', latex: '\\boxed{I_{\\Delta,1}=\\frac9{500}\\,\\mathrm{kg\\,m^2}},\\qquad \\boxed{T_{0,1}=\\frac{\\pi\\sqrt3}{5}\\,\\mathrm{s}},\\qquad \\boxed{L_{eq,1}=\\frac3{10}\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'القرص مع كتلة نقطية ومحور يمر بالمركز',
            steps: [
              { step: '1', text: 'القانون: الكتلة الكلية مجموع الكتلتين، ومركز العطالة متوسط موزون؛ عزم الجملة يجمع عزم القرص وعزم الكتلة المضافة. نعوض بعدها d₂=R/2 في علاقة الدور والطول المكافئ.', latex: 'm_{tot}=2M,\\qquad d_2=\\frac{MR}{2M}=\\frac R2,\\qquad I_{\\Delta,2}=I_C+MR^2=\\frac32MR^2,\\qquad T_{0,2}=2\\pi\\sqrt{\\frac{I_{\\Delta,2}}{m_{tot}gd_2}},\\qquad L_{eq,2}=\\frac{I_{\\Delta,2}}{m_{tot}d_2}' },
              { step: '2', text: 'التعويض بالقيم الكسرية للكتلة ونصف القطر، مع d₂=R/2.', latex: 'm_{tot}=2\\frac3{10},\\qquad d_2=\\frac12\\frac15,\\qquad I_{\\Delta,2}=\\frac32\\frac3{10}\\left(\\frac15\\right)^2,\\qquad T_{0,2}=2\\pi\\sqrt{\\frac{I_{\\Delta,2}}{m_{tot}(10)d_2}},\\qquad L_{eq,2}=\\frac{I_{\\Delta,2}}{m_{tot}d_2}' },
              { step: '3', text: 'الاختزال: نبسط الكتلة ومركز العطالة وعزم العطالة، ثم نختزل تعبير الدور والطول.', latex: 'm_{tot}=\\frac35,\\qquad d_2=\\frac1{10},\\qquad I_{\\Delta,2}=\\frac9{500},\\qquad T_{0,2}=2\\pi\\sqrt{\\frac3{100}}=\\frac{\\pi\\sqrt3}{5},\\qquad L_{eq,2}=\\frac3{10}' },
              { step: '4', text: 'الناتج النهائي لخصائص الجملة الثانية.', latex: '\\boxed{m_{tot}=\\frac35\\,\\mathrm{kg}},\\quad \\boxed{d_2=\\frac1{10}\\,\\mathrm{m}},\\quad \\boxed{I_{\\Delta,2}=\\frac9{500}\\,\\mathrm{kg\\,m^2}},\\quad \\boxed{T_{0,2}=\\frac{\\pi\\sqrt3}{5}\\,\\mathrm{s}},\\quad \\boxed{L_{eq,2}=\\frac3{10}\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'السرعة الزاوية عند الشاقول',
            steps: [
              { step: '1', text: 'القانون: نحفظ الطاقة بين التحرير والشاقول. مركز القرص يقع على المحور فلا يتغير ارتفاعه؛ لذلك يتغير مقدار طاقة الوضع للكتلة النقطية وحدها.', latex: 'MgR\\left(1-\\cos\\theta_0\\right)=\\frac12I_{\\Delta,2}\\omega^2' },
              { step: '2', text: 'التعويض: نستخدم M=3/10 kg وR=1/5 m وIΔ,2=9/500 kg·m² وθ₀=4/5 rad.', latex: '\\frac3{10}(10)\\frac15\\left(1-\\cos\\frac45\\right)=\\frac12\\frac9{500}\\omega^2' },
              { step: '3', text: 'الاختزال: نعزل ω² بعد اختزال معاملات الكسر.', latex: '\\omega^2=\\frac{2(\\frac35)(1-\\cos\\frac45)}{\\frac9{500}}=\\frac{200}{3}\\left(1-\\cos\\frac45\\right)' },
              { step: '4', text: 'الناتج الدقيق دون تقريب عشري؛ تبقى قيمة جيب التمام كما هي.', latex: '\\boxed{\\omega=\\sqrt{\\frac{200}{3}\\left(1-\\cos\\frac45\\right)}\\,\\mathrm{rad\\,s^{-1}}}' },
            ],
          },
        ],
      },
      {
        title: 'المسألة الشاملة الثانية — النواس الثقلي المركب',
        sourceTitle: 'المسألة رقم 2 — ساق خفيفة وكتلتان نقطيتان',
        problemDiagram: 'unequal-masses-center-pivot',
        statement: 'يتألف نواس ثقلي مركب من ساق مهملة الكتلة طولها $L=1\\,\\mathrm{m}$ تحمل كتلة نقطية $m_1=\\frac25\\,\\mathrm{kg}$ عند طرفها العلوي وكتلة $m_2=\\frac35\\,\\mathrm{kg}$ عند طرفها السفلي. تهتز الساق حول محور أفقي يمر من منتصفها في مستوى شاقولي. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$ و$\\pi^2=10$.',
        statementLatex: 'L=1\\,\\mathrm{m},\\qquad m_1=\\frac25\\,\\mathrm{kg},\\qquad m_2=\\frac35\\,\\mathrm{kg},\\qquad g=10\\,\\mathrm{m\\,s^{-2}},\\qquad \\pi^2=10',
        requirements: [
          'احسب كتلة الجملة.',
          'احسب بعد مركز عطالة الجملة عن المحور.',
          'احسب عزم عطالة الجملة حول المحور.',
          'استنتج الدور الخاص للسعات الصغيرة.',
          'احسب طول النواس البسيط المواقت.',
          'إذا أزيحت الجملة بزاوية 60° وتركت من السكون، احسب سرعتها الزاوية عند الشاقول.',
          'احسب السرعة الخطية للكتلة m₁ عند الشاقول.',
          'احسب السرعة الخطية للكتلة m₂ عند الشاقول.',
          'احسب السرعة الخطية لمركز العطالة عند الشاقول.',
          'إذا كانت سرعتها الزاوية عند الشاقول 2√2 rad/s، استنتج سعتها الزاوية.',
        ],
        answer: [
          {
            type: 'data',
            latex: 'm_{\\mathrm{tot}}=1\\,\\mathrm{kg},\\qquad I_\\Delta=\\frac14\\,\\mathrm{kg\\,m^2},\\qquad d=\\frac1{10}\\,\\mathrm{m}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — كتلة الجملة',
            steps: [
              { step: '1', text: 'القانون: كتلة الجملة تساوي مجموع كتل مكوناتها.', latex: 'm_{\\mathrm{tot}}=m_1+m_2' },
              { step: '2', text: 'التعويض بالكتلتين المعطاتين على صورة كسور.', latex: 'm_{\\mathrm{tot}}=\\frac25+\\frac35' },
              { step: '3', text: 'الاختزال بجمع البسطين لتساوي المقامين.', latex: 'm_{\\mathrm{tot}}=\\frac{2+3}{5}=1' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{m_{\\mathrm{tot}}=1\\,\\mathrm{kg}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — بعد مركز العطالة',
            steps: [
              { step: '1', text: 'القانون: نستخدم متوسط المواضع الموزون بالكتل. نعد الاتجاه نحو الكتلة الأكبر موجباً، لذا نطرح عزم الكتلة الواقعة في الجهة المقابلة.', latex: 'd=\\frac{m_2(L/2)-m_1(L/2)}{m_{\\mathrm{tot}}}' },
              { step: '2', text: 'التعويض بنصف طول الساق L/2=1/2 m وبالكتلتين والكتلة الكلية.', latex: 'd=\\frac{\\frac35\\frac12-\\frac25\\frac12}{1}' },
              { step: '3', text: 'الاختزال: نخرج L/2 عاملاً مشتركاً ونبسط الفرق.', latex: 'd=\\frac12\\left(\\frac15\\right)=\\frac1{10}\\,\\mathrm{m}' },
              { step: '4', text: 'الناتج موجب، أي إن مركز العطالة يقع باتجاه الكتلة الأكبر.', latex: '\\boxed{d=\\frac1{10}\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — عزم عطالة الجملة',
            steps: [
              { step: '1', text: 'القانون: لكل كتلة نقطية I=mr²؛ نجمع عزمي الكتلتين اللتين تبعدان L/2 عن المحور.', latex: 'I_\\Delta=m_1\\left(\\frac L2\\right)^2+m_2\\left(\\frac L2\\right)^2=(m_1+m_2)\\frac{L^2}{4}' },
              { step: '2', text: 'التعويض بكتلة الجملة الكلية m_tot=1 kg وطول الساق L=1 m.', latex: 'I_\\Delta=1\\times\\frac{1^2}{4}' },
              { step: '3', text: 'الاختزال.', latex: 'I_\\Delta=\\frac14\\,\\mathrm{kg\\,m^2}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{I_\\Delta=\\frac14\\,\\mathrm{kg\\,m^2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — الدور الخاص للسعات الصغيرة',
            steps: [
              { step: '1', text: 'القانون: دور النواس الثقلي المركب للسعات الصغيرة.', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{m_{\\mathrm{tot}}gd}}' },
              { step: '2', text: 'التعويض بالقيم المحسوبة للكتلة وعزم العطالة وبعد مركز العطالة.', latex: 'T_0=2\\pi\\sqrt{\\frac{\\frac14}{1(10)(\\frac1{10})}}' },
              { step: '3', text: 'الاختزال: المقام يساوي 1، والجذر التربيعي لـ 1/4 يساوي 1/2.', latex: 'T_0=2\\pi\\sqrt{\\frac14}=\\pi\\,\\mathrm{s}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{T_0=\\pi\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — طول النواس البسيط المواقت',
            steps: [
              { step: '1', text: 'القانون: نساوي دوري النواس المركب والبسيط، ثم نساوي صيغتي T² ونختزل 4π²/g؛ فنحصل على L_eq=IΔ/(m_tot d).', latex: 'T_{\\mathrm{compound}}^2=\\frac{4\\pi^2I_\\Delta}{m_{\\mathrm{tot}}gd},\\qquad T_{\\mathrm{simple}}^2=\\frac{4\\pi^2L_{\\mathrm{eq}}}{g}\\Rightarrow L_{\\mathrm{eq}}=\\frac{I_\\Delta}{m_{\\mathrm{tot}}d}' },
              { step: '2', text: 'التعويض بعزم العطالة والكتلة وبعد مركز العطالة.', latex: 'L_{\\mathrm{eq}}=\\frac{\\frac14}{1\\times\\frac1{10}}' },
              { step: '3', text: 'الاختزال: القسمة على 1/10 تكافئ الضرب في 10.', latex: 'L_{\\mathrm{eq}}=\\frac14\\times10=\\frac{10}{4}=\\frac52\\,\\mathrm{m}' },
              { step: '4', text: 'الناتج النهائي في أبسط صورة.', latex: '\\boxed{L_{\\mathrm{eq}}=\\frac52\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 6 — السرعة الزاوية عند الشاقول',
            steps: [
              { step: '1', text: 'القانون: من انحفاظ الطاقة، تتحول طاقة الوضع المفقودة إلى طاقة حركة دورانية عند الشاقول.', latex: 'm_{\\mathrm{tot}}gd(1-\\cos\\theta_{\\max})=\\frac12I_\\Delta\\omega^2' },
              { step: '2', text: 'التعويض: زاوية التحرير 60°، وcos 60°=1/2؛ نعوض بقيم الكتلة وبعد المركز وعزم العطالة.', latex: '1(10)\\frac1{10}\\left(1-\\frac12\\right)=\\frac12\\frac14\\omega^2' },
              { step: '3', text: 'الاختزال: الطرف الأيسر يساوي 1/2 J، ومنه ω²=4 s⁻².', latex: '\\frac12=\\frac18\\omega^2\\Rightarrow\\omega^2=4' },
              { step: '4', text: 'الناتج هو مقدار السرعة الزاوية عند الشاقول.', latex: '\\boxed{\\omega=2\\,\\mathrm{rad\\,s^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 7 — سرعة الكتلة m₁ عند الشاقول',
            steps: [
              { step: '1', text: 'القانون: في الدوران حول محور ثابت، سرعة النقطة تساوي ω مضروبة في بعدها عن المحور.', latex: 'v_1=\\omega\\frac L2' },
              { step: '2', text: 'التعويض بالسرعة الزاوية المحسوبة ونصف طول الساق.', latex: 'v_1=2\\times\\frac12\\,\\mathrm{m\\,s^{-1}}' },
              { step: '3', text: 'الاختزال.', latex: 'v_1=1\\,\\mathrm{m\\,s^{-1}}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{v_1=1\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 8 — سرعة الكتلة m₂ عند الشاقول',
            steps: [
              { step: '1', text: 'القانون: في الدوران حول محور ثابت، سرعة النقطة تساوي ω مضروبة في بعدها عن المحور.', latex: 'v_2=\\omega\\frac L2' },
              { step: '2', text: 'التعويض بالسرعة الزاوية المحسوبة ونصف طول الساق.', latex: 'v_2=2\\times\\frac12\\,\\mathrm{m\\,s^{-1}}' },
              { step: '3', text: 'الاختزال.', latex: 'v_2=1\\,\\mathrm{m\\,s^{-1}}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{v_2=1\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 9 — سرعة مركز العطالة عند الشاقول',
            steps: [
              { step: '1', text: 'القانون: يتحرك مركز العطالة على دائرة نصف قطرها بعده d عن المحور، لذلك v_C=ωd.', latex: 'v_C=\\omega d' },
              { step: '2', text: 'التعويض بالسرعة الزاوية وبعد مركز العطالة.', latex: 'v_C=2\\times\\frac1{10}\\,\\mathrm{m\\,s^{-1}}' },
              { step: '3', text: 'الاختزال.', latex: 'v_C=\\frac2{10}=\\frac15\\,\\mathrm{m\\,s^{-1}}' },
              { step: '4', text: 'الناتج النهائي في أبسط صورة.', latex: '\\boxed{v_C=\\frac15\\,\\mathrm{m\\,s^{-1}}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 10 — السعة من السرعة الزاوية',
            steps: [
              { step: '1', text: 'القانون: نبدأ من انحفاظ الطاقة، ثم نعيد ترتيبها لعزل cos θmax؛ لأن طاقة الحركة عند الشاقول تساوي نقصان طاقة الوضع من السعة.', latex: '\\frac12I_\\Delta\\omega^2=m_{\\mathrm{tot}}gd(1-\\cos\\theta_{\\max})\\Rightarrow\\cos\\theta_{\\max}=1-\\frac{I_\\Delta\\omega^2}{2m_{\\mathrm{tot}}gd}' },
              { step: '2', text: 'التعويض بالقيم المعطاة: ω=2√2 rad/s، ونعوض بقيم I والكتلة وبعد المركز.', latex: '\\cos\\theta_{\\max}=1-\\frac{\\frac14(2\\sqrt2)^2}{2(1)(10)(\\frac1{10})}' },
              { step: '3', text: 'الاختزال: (2√2)²=8، والكسر المطروح يساوي 1؛ إذن cos θmax=0.', latex: '\\cos\\theta_{\\max}=1-\\frac2{2}=0' },
              { step: '4', text: 'الناتج: الزاوية بين صفر وπ/2 التي جيب تمامها صفر هي π/2 rad.', latex: '\\boxed{\\theta_{\\max}=\\frac\\pi2\\,\\mathrm{rad}}' },
            ],
          },
        ],
      },
      {
        title: 'المسألة الشاملة — القرص النواس الثقلي المركب',
        sourceTitle: 'المسألة رقم 3 — الفقرتان A وB',
        problemDiagram: 'disk-with-rim-mass',
        statement: 'قرص متجانس نصف قطره $r=1/6\\,\\mathrm{m}$ يتأرجح أولًا حول محور أفقي مماس لمحيطه في مستوى شاقولي، ثم نثبت كتلة نقطية $m^{\\prime}$ مساوية لكتلة القرص عند نقطة من محيطه ونجعله يتأرجح حول محور أفقي يمر من مركزه. خذ $g=10\\,\\mathrm{m\\,s^{-2}}$ و$\\pi^2=10$.',
        statementLatex: 'r=\\frac16\\,\\mathrm{m},\\qquad I_C=\\frac12mr^2,\\qquad g=10\\,\\mathrm{m\\,s^{-2}},\\qquad \\pi^2=10',
        requirements: [
          'للقرص المعلق من نقطة على محيطه، احسب عزم العطالة حول محور التعليق.',
          'احسب الدور الخاص لهذا النواس للسعات الصغيرة.',
          'احسب تقريب الدور عند السعة الزاوية θmax = 60°.',
          'إذا كان عزم عطالة القرص حول محور يمر من مركزه I_C = 1/24 kg·m²، احسب كتلته.',
          'في حالة القرص مع الكتلة النقطية، احسب عزم عطالة الجملة.',
          'احسب بعد مركز عطالة الجملة عن المحور.',
          'احسب الدور الخاص للجملة.',
          'احسب الطول المكافئ للنواس.',
        ],
        answer: [
          {
            type: 'data',
            latex: 'r=\\frac16\\,\\mathrm{m},\\qquad g=10\\,\\mathrm{m\\,s^{-2}},\\qquad \\theta_{\\max}=\\frac{\\pi}{3}\\,\\mathrm{rad}',
          },
          {
            type: 'workedCase',
            title: 'المطلوب 1 — عزم عطالة القرص حول المحور المماس',
            steps: [
              { step: '1', text: 'القانون: نستخدم مبرهنة المحاور المتوازية لأن المحور المماس يبعد r عن محور مركز القرص. ثم نعوض قانون عزم القرص المركزي I_C=mr²/2.', latex: 'I_\\Delta=I_C+mr^2,\\qquad I_C=\\frac12mr^2' },
              { step: '2', text: 'التعويض بعزم القرص المركزي في قانون المحاور المتوازية.', latex: 'I_\\Delta=\\frac12mr^2+mr^2' },
              { step: '3', text: 'الاختزال بجمع معاملات mr²، ثم نعوض r=1/6 m.', latex: 'I_\\Delta=\\frac32mr^2=\\frac32m\\left(\\frac16\\right)^2=\\frac{m}{24}' },
              { step: '4', text: 'الناتج بدلالة كتلة القرص m المقاسة بالكيلوغرام؛ تكون وحدة عزم العطالة kg·m². تُحسب الكتلة في الطلب الرابع.', latex: '\\boxed{I_\\Delta=\\frac{m}{24}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 2 — دور القرص للسعات الصغيرة',
            steps: [
              { step: '1', text: 'القانون: دور النواس المركب T₀=2π√(IΔ/mgd). نعوض IΔ=3mr²/2 وd=r؛ فتُختزل الكتلة ويصبح القانون T₀=2π√(3r/2g).', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{mgd}}=2\\pi\\sqrt{\\frac{3mr^2/2}{mgr}}=2\\pi\\sqrt{\\frac{3r}{2g}}' },
              { step: '2', text: 'التعويض بنصف القطر r=1/6 m وتسارع الجاذبية g=10 m/s².', latex: 'T_0=2\\pi\\sqrt{\\frac{3(\\frac16)}{2(10)}}' },
              { step: '3', text: 'الاختزال: ما تحت الجذر يساوي 1/40، ومع π²=10 يكون 2π/√40=1.', latex: 'T_0=2\\pi\\sqrt{\\frac1{40}}=\\frac{\\pi}{\\sqrt{10}}=1\\,\\mathrm{s}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{T_0=1\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 3 — تصحيح الدور للسعة الكبيرة',
            steps: [
              { step: '1', text: 'القانون: نستخدم تصحيح الدور للسعة المحدودة؛ وهو تقريب من الرتبة الأولى يعتمد على مربع السعة الزاوية بالراديان.', latex: 'T_0^{\\prime}\\approx T_0\\left(1+\\frac{\\theta_{\\max}^2}{16}\\right)' },
              { step: '2', text: 'التعويض: T₀=1 s وθmax=π/3 rad وπ²=10.', latex: 'T_0^{\\prime}\\approx1\\left(1+\\frac{(\\frac\\pi3)^2}{16}\\right)=1+\\frac{10}{144}' },
              { step: '3', text: 'الاختزال: نبسط 10/144 بقسمة البسط والمقام على 2، ثم نجمع 1=72/72.', latex: 'T_0^{\\prime}\\approx1+\\frac5{72}=\\frac{72}{72}+\\frac5{72}=\\frac{77}{72}\\,\\mathrm{s}' },
              { step: '4', text: 'الناتج التقريبي الدقيق ككسر مختزل وفق علاقة تصحيح السعة.', latex: '\\boxed{T_0^{\\prime}\\approx\\frac{77}{72}\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 4 — كتلة القرص من عزم عطالته',
            steps: [
              { step: '1', text: 'القانون: عزم عطالة القرص حول محور يمر بمركزه هو I_C=mr²/2؛ نعيد ترتيب القانون لعزل m.', latex: 'I_C=\\frac12mr^2\\Rightarrow m=\\frac{2I_C}{r^2}' },
              { step: '2', text: 'التعويض بقيمة عزم العطالة ونصف القطر المعطيين ككسرين.', latex: 'm=\\frac{2(\\frac1{24})}{(\\frac16)^2}' },
              { step: '3', text: 'الاختزال: نقسم على 1/36 بضرب البسط في 36.', latex: 'm=\\frac1{12}\\times36=3\\,\\mathrm{kg}' },
              { step: '4', text: 'الناتج النهائي لكتلة القرص.', latex: '\\boxed{m=3\\,\\mathrm{kg}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 5 — عزم عطالة الجملة مع الكتلة النقطية',
            steps: [
              { step: '1', text: 'القانون: عزم عطالة الجملة حول محور مركز القرص يساوي عزم القرص المركزي مضافاً إليه عزم الكتلة النقطية mr².', latex: 'I_{\\Delta}=I_C+mr^2,\\qquad I_C=\\frac12mr^2' },
              { step: '2', text: 'التعويض بكتلة القرص m=3 kg ونصف القطر r=1/6 m.', latex: 'I_{\\Delta}=\\frac12(3)\\left(\\frac16\\right)^2+3\\left(\\frac16\\right)^2' },
              { step: '3', text: 'الاختزال: نجمع معاملي العزم ثم نبسط الكسر.', latex: 'I_{\\Delta}=\\frac32(3)\\frac1{36}=\\frac9{72}=\\frac18\\,\\mathrm{kg\\,m^2}' },
              { step: '4', text: 'الناتج النهائي في أبسط صورة.', latex: '\\boxed{I_{\\Delta}=\\frac18\\,\\mathrm{kg\\,m^2}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 6 — بعد مركز العطالة للجملة',
            steps: [
              { step: '1', text: 'القانون: مركز العطالة هو المتوسط الموزون للمواضع. مركز القرص على المحور عند x=0 والكتلة المضافة عند x=r؛ والكتلتان متساويتان.', latex: 'm_{\\mathrm{tot}}=m+m,\\qquad d=\\frac{m(0)+mr}{m+m}' },
              { step: '2', text: 'التعويض: نضع r=1/6 m، مع تساوي الكتلتين m=3 kg.', latex: 'd=\\frac{3(0)+3(\\frac16)}{3+3}' },
              { step: '3', text: 'الاختزال: تتلاشى الكتلة المشتركة ويصبح البعد نصف نصف القطر.', latex: 'd=\\frac r2=\\frac12\\frac16=\\frac1{12}\\,\\mathrm{m}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{d=\\frac1{12}\\,\\mathrm{m}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 7 — دور الجملة مع الكتلة النقطية',
            steps: [
              { step: '1', text: 'القانون: نستخدم دور النواس المركب. وبالتعويض عن IΔ=3mr²/2 وكتلة الجملة 2m وبعد مركزها r/2 تختزل الكتلة ويؤول ما تحت الجذر إلى 3r/(2g).', latex: 'T_0=2\\pi\\sqrt{\\frac{I_\\Delta}{m_{\\mathrm{tot}}gd}}=2\\pi\\sqrt{\\frac{\\frac32mr^2}{(2m)g(\\frac r2)}}=2\\pi\\sqrt{\\frac{3r}{2g}}' },
              { step: '2', text: 'التعويض بنصف القطر r=1/6 m وتسارع الجاذبية g=10 m/s².', latex: 'T_0=2\\pi\\sqrt{\\frac{3(\\frac16)}{2(10)}}' },
              { step: '3', text: 'الاختزال: ما تحت الجذر يساوي 1/40؛ وبما أن π²=10 يكون الدور 1 s.', latex: 'T_0=2\\pi\\sqrt{\\frac1{40}}=\\frac{\\pi}{\\sqrt{10}}=1\\,\\mathrm{s}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{T_0=1\\,\\mathrm{s}}' },
            ],
          },
          {
            type: 'workedCase',
            title: 'المطلوب 8 — الطول المكافئ للنواس',
            steps: [
              { step: '1', text: 'القانون: نساوي صيغة دور النواس المركب بصيغة دور النواس البسيط، ونختزل العوامل المشتركة لنحصل على L_eq=IΔ/(m_tot d).', latex: 'T_{\\mathrm{compound}}^2=\\frac{4\\pi^2I_\\Delta}{m_{\\mathrm{tot}}gd},\\qquad T_{\\mathrm{simple}}^2=\\frac{4\\pi^2L_{\\mathrm{eq}}}{g}\\Rightarrow L_{\\mathrm{eq}}=\\frac{I_\\Delta}{m_{\\mathrm{tot}}d}' },
              { step: '2', text: 'التعويض بعزم العطالة وكتلة الجملة وبعد مركز عطالتها المحسوبة.', latex: 'L_{\\mathrm{eq}}=\\frac{\\frac18}{6\\times\\frac1{12}}' },
              { step: '3', text: 'الاختزال: حاصل ضرب المقام يساوي 1/2، ثم نقسم 1/8 عليه.', latex: 'L_{\\mathrm{eq}}=\\frac18\\times2=\\frac14\\,\\mathrm{m}' },
              { step: '4', text: 'الناتج النهائي.', latex: '\\boxed{L_{\\mathrm{eq}}=\\frac14\\,\\mathrm{m}}' },
            ],
          },
        ],
      },
    ],
  },
];
