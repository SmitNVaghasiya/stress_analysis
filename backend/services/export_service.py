import pandas as pd
import os
import json
from datetime import datetime
from typing import Dict, Any, List
import aiofiles
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors

class ExportService:
    def __init__(self):
        self.export_dir = "exports"
        os.makedirs(self.export_dir, exist_ok=True)
    
    async def export_to_csv(self, results: Dict[str, Any], session_id: str) -> str:
        """Export results to CSV format"""
        try:
            # Prepare data for CSV
            csv_data = self._prepare_csv_data(results)
            
            # Create DataFrame
            df = pd.DataFrame(csv_data)
            
            # Generate filename
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"stress_analysis_{session_id}_{timestamp}.csv"
            filepath = os.path.join(self.export_dir, filename)
            
            # Export to CSV
            df.to_csv(filepath, index=False, encoding='utf-8')
            
            return filepath
            
        except Exception as e:
            print(f"Error exporting to CSV: {e}")
            raise
    
    def _prepare_csv_data(self, results: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Prepare data structure for CSV export"""
        csv_data = []
        
        # Add session information
        csv_data.append({
            "Field": "Session ID",
            "Value": results.get("session_id", "N/A")
        })
        csv_data.append({
            "Field": "Analysis Date",
            "Value": results.get("created_at", "N/A")
        })
        csv_data.append({
            "Field": "",
            "Value": ""
        })
        
        # Add Stress Analysis Results
        csv_data.append({
            "Field": "Total Score",
            "Value": results.get("analysis", {}).get("total_score", "N/A")
        })
        csv_data.append({
            "Field": "Stress Category",
            "Value": results.get("analysis", {}).get("category_string", "N/A")
        })
        csv_data.append({
            "Field": "Counselling Message",
            "Value": results.get("analysis", {}).get("counselling_message", "N/A")
        })
        csv_data.append({
            "Field": "Gender (Encoded)",
            "Value": results.get("analysis", {}).get("gender", "N/A")
        })
        csv_data.append({
            "Field": "",
            "Value": ""
        })
        
        # Add individual responses
        responses = results.get("responses", [])
        csv_data.append({
            "Field": "Question Responses",
            "Value": ""
        })
        
        for response in responses:
            csv_data.append({
                "Field": f"Q{response.get('question_id', 'N/A')}",
                "Value": f"{response.get('answer', 'N/A')}/7 - {response.get('question_text', 'N/A')}"
            })
        
        return csv_data
    
    async def export_to_pdf(self, results: Dict[str, Any], session_id: str) -> str:
        """Export results to PDF format"""
        try:
            # Generate filename
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"stress_analysis_{session_id}_{timestamp}.pdf"
            filepath = os.path.join(self.export_dir, filename)
            
            # Create PDF document
            doc = SimpleDocTemplate(filepath, pagesize=A4)
            styles = getSampleStyleSheet()
            
            # Create custom styles
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=18,
                spaceAfter=30,
                alignment=1  # Center alignment
            )
            
            heading_style = ParagraphStyle(
                'CustomHeading',
                parent=styles['Heading2'],
                fontSize=14,
                spaceAfter=12,
                spaceBefore=20
            )
            
            normal_style = styles['Normal']
            
            # Build PDF content
            story = []
            
            # Title
            story.append(Paragraph("Stress Analysis Report", title_style))
            story.append(Spacer(1, 20))
            
            # Session Information
            story.append(Paragraph("Session Information", heading_style))
            story.append(Paragraph(f"<b>Session ID:</b> {results.get('session_id', 'N/A')}", normal_style))
            story.append(Paragraph(f"<b>Analysis Date:</b> {results.get('timestamp', 'N/A')}", normal_style))
            story.append(Spacer(1, 12))
            
            # Stress Analysis Results
            analysis_data = results.get("analysis", {})
            story.append(Paragraph("Stress Analysis Results", heading_style))
            story.append(Paragraph(f"<b>Total Score:</b> {analysis_data.get('total_score', 'N/A')}", normal_style))
            story.append(Paragraph(f"<b>Stress Category:</b> {analysis_data.get('category_string', 'N/A')}", normal_style))
            story.append(Paragraph(f"<b>Counselling Message:</b> {analysis_data.get('counselling_message', 'N/A')}", normal_style))
            story.append(Paragraph(f"<b>Gender (Encoded):</b> {analysis_data.get('gender', 'N/A')}", normal_style))
            story.append(Spacer(1, 12))
            
            # Question Responses Summary
            story.append(Paragraph("Questionnaire Responses Summary", heading_style))
            responses = results.get("responses", [])
            
            if responses:
                # Separate demographic and stress responses
                stress_responses = [r for r in responses if isinstance(r.get('answer'), (int, float)) and r.get('answer', 0) <= 7]
                demographic_responses = [r for r in responses if r not in stress_responses]
                
                # Show demographic summary
                if demographic_responses:
                    story.append(Paragraph("Demographic Information:", heading_style))
                    for response in demographic_responses[:10]:  # Show first 10
                        question_text = response.get('question_text', response.get('questionText', 'N/A'))
                        answer = response.get('answer', 'N/A')
                        story.append(Paragraph(f"• {question_text}: {answer}", normal_style))
                    story.append(Spacer(1, 12))
                
                # Show stress responses summary (only if we have stress questions)
                if stress_responses:
                    # Create summary table
                    summary_data = [["Stress Level", "Count", "Percentage"]]
                    
                    # Count responses by stress level
                    stress_counts = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0}
                    for response in stress_responses:
                        answer = response.get('answer', 0)
                        if isinstance(answer, (int, float)) and 0 <= answer <= 7:
                            stress_counts[int(answer)] += 1
                    
                    total_questions = len(stress_responses)
                    if total_questions > 0:
                        for level, count in stress_counts.items():
                            if count > 0:
                                percentage = (count / total_questions) * 100
                                level_desc = self._get_stress_description(level)
                                summary_data.append([level_desc, str(count), f"{percentage:.1f}%"])
                        
                        # Create table
                        table = Table(summary_data, colWidths=[2*inch, 1*inch, 1*inch])
                        table.setStyle(TableStyle([
                            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                            ('FONTSIZE', (0, 0), (-1, 0), 12),
                            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                            ('GRID', (0, 0), (-1, -1), 1, colors.black)
                        ]))
                        
                        story.append(table)
                        story.append(Spacer(1, 12))
                        
                        # High stress areas
                        high_stress_responses = [r for r in stress_responses if isinstance(r.get('answer'), (int, float)) and r.get('answer', 0) >= 5]
                        if high_stress_responses:
                            story.append(Paragraph("High Stress Areas (Score 5-7):", heading_style))
                            for response in high_stress_responses[:5]:  # Show top 5
                                question_text = response.get('question_text', response.get('questionText', 'N/A'))
                                story.append(Paragraph(
                                    f"• {question_text} - Score: {response.get('answer', 'N/A')}/7",
                                    normal_style
                                ))
            
            # Build PDF
            doc.build(story)
            
            return filepath
            
        except Exception as e:
            print(f"Error exporting to PDF: {e}")
            raise
    
    def _get_stress_description(self, score: int) -> str:
        """Convert numerical score to descriptive text"""
        descriptions = {
            0: "Did not experience",
            1: "No stress",
            2: "Very little stress",
            3: "Somewhat stress",
            4: "Average stress",
            5: "Much stress",
            6: "Too much stress",
            7: "Unbearable stress"
        }
        return descriptions.get(score, f"Score {score}")
    
    def cleanup_old_exports(self, max_age_hours: int = 24):
        """Clean up old export files"""
        try:
            current_time = datetime.now()
            for filename in os.listdir(self.export_dir):
                filepath = os.path.join(self.export_dir, filename)
                if os.path.isfile(filepath):
                    file_age = current_time - datetime.fromtimestamp(os.path.getctime(filepath))
                    if file_age.total_seconds() > (max_age_hours * 3600):
                        os.remove(filepath)
                        print(f"Cleaned up old export: {filename}")
        except Exception as e:
            print(f"Error cleaning up exports: {e}")
    
    def get_export_info(self) -> Dict[str, Any]:
        """Get information about the export service"""
        try:
            export_count = len(os.listdir(self.export_dir))
            return {
                "export_directory": self.export_dir,
                "total_exports": export_count,
                "supported_formats": ["CSV", "PDF"],
                "cleanup_enabled": True
            }
        except Exception as e:
            return {
                "error": str(e),
                "supported_formats": ["CSV", "PDF"]
            }
