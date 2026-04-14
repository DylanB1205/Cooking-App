import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-weekly-report-component',
  imports: [],
  templateUrl: './weekly-report-component.html',
  styleUrl: './weekly-report-component.scss',
  encapsulation: ViewEncapsulation.None
})
export class WeeklyReportComponent implements OnInit {
  safeHtml: SafeHtml = "";

  constructor(private sanitizer: DomSanitizer){}

  async ngOnInit() {
    this.loadReport();
  }


  async loadReport() {
    try {
      const response = await fetch("https://amcgohan.github.io/lambsauce-cancook/weekly-reports");
      if (response.ok) {
        const html = await response.text();
        const cleaned = html
          .replace(/<link[^>]*stylesheet[^>]*\/?>/gi, '')  // handles <link ... /> and <link ...>
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '') // strip any inline <style> blocks
          .replace(/<h1><a href="https:\/\/amcgohan\.github\.io\/lambsauce-cancook\/">[^<]*<\/a><\/h1>/gi, ''); // Remove lambsauce-cancook link at top
        this.safeHtml = this.sanitizer.bypassSecurityTrustHtml(cleaned);
        // console.log("Raw HTML: ", cleaned)
      }
    } catch (error) {
      console.log("Report error: ", error);
    }
  }

}
