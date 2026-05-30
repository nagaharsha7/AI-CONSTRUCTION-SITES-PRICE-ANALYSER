import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

# Define cohesive color scheme
PRIMARY_COLOR = HexColor("#0f172a")    # Slate 900
SECONDARY_COLOR = HexColor("#0284c7")  # Sky 600
TEXT_DARK = HexColor("#334155")        # Slate 700
BG_LIGHT = HexColor("#f8fafc")         # Slate 50
BORDER_COLOR = HexColor("#e2e8f0")     # Slate 200
ACCENT_COLOR = HexColor("#f1f5f9")     # Slate 100

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to draw header, footer, and dynamic total page numbers.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(TEXT_DARK)
        
        # Draw header (on pages after the first page)
        if self._pageNumber > 1:
            self.drawString(54, 750, "AI Construction Cost Estimator - Detailed Report")
            self.setStrokeColor(BORDER_COLOR)
            self.setLineWidth(0.5)
            self.line(54, 742, 558, 742)
            
        # Draw footer
        self.setStrokeColor(BORDER_COLOR)
        self.setLineWidth(0.5)
        self.line(54, 45, 558, 45)
        
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(558, 30, page_str)
        self.drawString(54, 30, f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Confidential Project Summary")
        self.restoreState()

def format_currency(val: float) -> str:
    return f"INR {val:,.2f}"

def build_pdf(estimate: dict, report: dict) -> io.BytesIO:
    """
    Compiles estimate cost models and Gemini narratives into a professional PDF document.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=60
    )
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=PRIMARY_COLOR,
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=14,
        textColor=SECONDARY_COLOR,
        spaceAfter=20
    )
    
    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=PRIMARY_COLOR,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=TEXT_DARK,
        spaceAfter=8
    )

    label_style = ParagraphStyle(
        'LabelText',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        textColor=PRIMARY_COLOR
    )

    val_style = ParagraphStyle(
        'ValueText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        textColor=TEXT_DARK
    )

    tbl_header_style = ParagraphStyle(
        'TblHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9.5,
        textColor=colors.white
    )

    story = []
    
    # 1. Header Branding Banner
    story.append(Paragraph("CONSTRUCTION COST ESTIMATOR", title_style))
    story.append(Paragraph(f"AI-Powered Detailed Budget & Strategic Evaluation Report", subtitle_style))
    
    # 2. Project Specifications Table
    story.append(Paragraph("1. Project Specifications", h1_style))
    
    spec_data = [
        [
            Paragraph("Property Parameter", label_style), Paragraph("Input Value", label_style),
            Paragraph("Property Parameter", label_style), Paragraph("Input Value", label_style)
        ],
        [
            Paragraph("Plot Area", label_style), Paragraph(f"{estimate['area']:,} sq ft", val_style),
            Paragraph("Building Type", label_style), Paragraph(str(estimate['building_type']), val_style)
        ],
        [
            Paragraph("Number of Floors", label_style), Paragraph(str(estimate['floors']), val_style),
            Paragraph("Material Quality", label_style), Paragraph(str(estimate['quality']), val_style)
        ],
        [
            Paragraph("Location", label_style), Paragraph(str(estimate['location']), val_style),
            Paragraph("Basement Included", label_style), Paragraph("Yes" if estimate.get('has_basement') else "No", val_style)
        ],
        [
            Paragraph("Parking Facility", label_style), Paragraph("Yes" if estimate.get('has_parking') else "No", val_style),
            Paragraph("Interior Finish", label_style), Paragraph(str(estimate['interior_finish']), val_style)
        ]
    ]
    
    spec_table = Table(spec_data, colWidths=[120, 130, 120, 130])
    spec_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), ACCENT_COLOR),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
        ('TOPPADDING', (0, 0), (-1, 0), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ('BACKGROUND', (0, 1), (-1, -1), colors.white),
        ('PADDING', (0, 0), (-1, -1), 6),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(spec_table)
    story.append(Spacer(1, 15))
    
    # 3. Cost Breakdown Table
    story.append(Paragraph("2. Financial Estimation & Breakdown", h1_style))
    
    total = estimate['estimated_cost']
    
    cost_data = [
        [Paragraph("Cost Component", tbl_header_style), Paragraph("Percentage", tbl_header_style), Paragraph("Estimated Cost (INR)", tbl_header_style)],
        [Paragraph("Materials & Procurements", val_style), Paragraph("55%", val_style), Paragraph(format_currency(total * 0.55), val_style)],
        [Paragraph("Labor & Contracting", val_style), Paragraph("25%", val_style), Paragraph(format_currency(total * 0.25), val_style)],
        [Paragraph("Electrical Fittings", val_style), Paragraph("5%", val_style), Paragraph(format_currency(total * 0.05), val_style)],
        [Paragraph("Plumbing & Sanitary", val_style), Paragraph("5%", val_style), Paragraph(format_currency(total * 0.05), val_style)],
        [Paragraph("Interior & Woodwork", val_style), Paragraph("7%", val_style), Paragraph(format_currency(total * 0.07), val_style)],
        [Paragraph("Permits, Approvals & Misc", val_style), Paragraph("3%", val_style), Paragraph(format_currency(total * 0.03), val_style)],
        [Paragraph("Total Estimated Budget", label_style), Paragraph("100%", label_style), Paragraph(format_currency(total), label_style)]
    ]
    
    cost_table = Table(cost_data, colWidths=[220, 100, 180])
    cost_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), PRIMARY_COLOR),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ('ROWBACKGROUNDS', (0, 1), (-1, -2), [colors.white, BG_LIGHT]),
        ('BACKGROUND', (0, -1), (-1, -1), ACCENT_COLOR),
        ('PADDING', (0, 0), (-1, -1), 6),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(cost_table)
    story.append(Spacer(1, 15))
    
    # Page break to separate inputs and cost sheet from deep AI analysis
    story.append(PageBreak())
    
    # 4. Gemini AI Professional Consultant Narrative
    story.append(Paragraph("3. AI Consulting Report & Recommendations", h1_style))
    story.append(Paragraph("<i>Prepared by StructAI Construction Consultant Engine powered by Gemini 2.5 Flash</i>", subtitle_style))
    
    sections = [
        ("Executive Summary", report.get("executive_summary", "")),
        ("Cost Breakdown Analysis", report.get("cost_breakdown_analysis", "")),
        ("Major Cost Drivers", report.get("major_cost_drivers", "")),
        ("Budget & Rate Evaluation", report.get("budget_evaluation", "")),
        ("Strategic Cost Saving Suggestions", report.get("cost_saving_suggestions", "")),
        ("Identified Construction Risks", report.get("construction_risks", "")),
        ("Recommended Budget Contingency Buffer", report.get("recommended_buffer", "")),
        ("Final Advisory Recommendation", report.get("final_recommendation", ""))
    ]
    
    for sec_title, sec_content in sections:
        # Prevent page breaks in the middle of a section if possible
        section_story = []
        section_story.append(Paragraph(f"<b>{sec_title}</b>", ParagraphStyle(
            'SubSecHeader', parent=styles['Heading3'], fontName='Helvetica-Bold', fontSize=10.5, leading=14, textColor=SECONDARY_COLOR, spaceBefore=8, spaceAfter=4, keepWithNext=True
        )))
        
        # Format markdown-like linebreaks into paragraph tags
        content_paragraphs = sec_content.split('\n\n')
        for cp in content_paragraphs:
            if cp.strip():
                # Re-replace simple list markers for ReportLab styling
                cleaned_cp = cp.replace('* ', '&bull; ').replace('- ', '&bull; ')
                section_story.append(Paragraph(cleaned_cp, body_style))
                
        section_story.append(Spacer(1, 4))
        story.append(KeepTogether(section_story))
        
    doc.build(story, canvasmaker=NumberedCanvas)
    buffer.seek(0)
    return buffer
