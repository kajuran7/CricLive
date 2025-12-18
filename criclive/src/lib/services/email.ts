import nodemailer from 'nodemailer'

interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

interface RegistrationEmailData {
  playerName: string
  tournamentName: string
  registrationDate: string
  paymentAmount: number
}

interface AuctionEmailData {
  bidderName: string
  itemName: string
  bidAmount: number
  auctionName: string
  endTime: string
}

interface PaymentConfirmationData {
  playerName: string
  amount: number
  tournamentName: string
  transactionId: string
  paymentDate: string
}

export class EmailService {
  private static transporter = process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
    : null

  // Send registration confirmation email
  static async sendRegistrationConfirmation(
    email: string,
    data: RegistrationEmailData
  ): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #00B140, #1FAD66); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Welcome to CricLive!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Your tournament registration is confirmed</p>
        </div>
        
        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Registration Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Player Name:</strong> ${data.playerName}</p>
            <p><strong>Tournament:</strong> ${data.tournamentName}</p>
            <p><strong>Registration Date:</strong> ${data.registrationDate}</p>
            <p><strong>Payment Amount:</strong> ₹${data.paymentAmount}</p>
          </div>
          
          <div style="background: #e8f5e8; padding: 20px; border-radius: 8px; border-left: 4px solid #00B140;">
            <h3 style="color: #00B140; margin-top: 0;">What's Next?</h3>
            <ul style="color: #555;">
              <li>You'll receive tournament updates via email</li>
              <li>Check your dashboard for team assignments</li>
              <li>Join the live auction when it begins</li>
              <li>Stay connected with your club members</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXTAUTH_URL}/player/dashboard" 
               style="background: #00B140; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Go to Dashboard
            </a>
          </div>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;">
          <p>© 2024 CricLive. All rights reserved.</p>
          <p>If you have any questions, please contact us at support@criclive.com</p>
        </div>
      </div>
    `

    return this.sendEmail({
      to: email,
      subject: `Registration Confirmed - ${data.tournamentName}`,
      html,
    })
  }

  // Send auction bid notification
  static async sendBidNotification(
    email: string,
    data: AuctionEmailData
  ): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #FFB020, #FF8C00); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">New Bid Placed!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Someone has outbid you on an auction item</p>
        </div>
        
        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Bid Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Item:</strong> ${data.itemName}</p>
            <p><strong>Current Bid:</strong> ₹${data.bidAmount}</p>
            <p><strong>Auction:</strong> ${data.auctionName}</p>
            <p><strong>End Time:</strong> ${data.endTime}</p>
          </div>
          
          <div style="background: #fff3cd; padding: 20px; border-radius: 8px; border-left: 4px solid #FFB020;">
            <h3 style="color: #856404; margin-top: 0;">Don't Miss Out!</h3>
            <p style="color: #856404; margin-bottom: 0;">
              Place a higher bid to stay in the running for this item. 
              The auction ends soon!
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXTAUTH_URL}/auctions/live/${data.auctionName}" 
               style="background: #FFB020; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Place Higher Bid
            </a>
          </div>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;">
          <p>© 2024 CricLive. All rights reserved.</p>
        </div>
      </div>
    `

    return this.sendEmail({
      to: email,
      subject: `New Bid - ${data.itemName}`,
      html,
    })
  }

  // Send payment confirmation
  static async sendPaymentConfirmation(
    email: string,
    data: PaymentConfirmationData
  ): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #28a745, #20c997); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Payment Successful!</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Your payment has been processed successfully</p>
        </div>
        
        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Payment Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Player Name:</strong> ${data.playerName}</p>
            <p><strong>Amount:</strong> ₹${data.amount}</p>
            <p><strong>Tournament:</strong> ${data.tournamentName}</p>
            <p><strong>Transaction ID:</strong> ${data.transactionId}</p>
            <p><strong>Payment Date:</strong> ${data.paymentDate}</p>
          </div>
          
          <div style="background: #d4edda; padding: 20px; border-radius: 8px; border-left: 4px solid #28a745;">
            <h3 style="color: #155724; margin-top: 0;">Payment Confirmed</h3>
            <p style="color: #155724; margin-bottom: 0;">
              Your payment has been successfully processed. You are now registered for the tournament.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXTAUTH_URL}/player/dashboard" 
               style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              View Dashboard
            </a>
          </div>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;">
          <p>© 2024 CricLive. All rights reserved.</p>
          <p>Keep this email for your records</p>
        </div>
      </div>
    `

    return this.sendEmail({
      to: email,
      subject: `Payment Confirmed - ${data.tournamentName}`,
      html,
    })
  }

  // Send tournament invitation
  static async sendTournamentInvitation(
    email: string,
    tournamentName: string,
    invitationLink: string,
    organizerName: string
  ): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #007bff, #0056b3); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Tournament Invitation</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">You've been invited to join a cricket tournament</p>
        </div>
        
        <div style="padding: 30px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Tournament Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <p><strong>Tournament:</strong> ${tournamentName}</p>
            <p><strong>Organizer:</strong> ${organizerName}</p>
            <p><strong>Platform:</strong> CricLive</p>
          </div>
          
          <div style="background: #cce7ff; padding: 20px; border-radius: 8px; border-left: 4px solid #007bff;">
            <h3 style="color: #004085; margin-top: 0;">Join the Tournament</h3>
            <p style="color: #004085; margin-bottom: 0;">
              Click the button below to register for this tournament and start your cricket journey!
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${invitationLink}" 
               style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Accept Invitation
            </a>
          </div>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 14px;">
          <p>© 2024 CricLive. All rights reserved.</p>
        </div>
      </div>
    `

    return this.sendEmail({
      to: email,
      subject: `Tournament Invitation - ${tournamentName}`,
      html,
    })
  }

  // Generic email sending method
  private static async sendEmail(options: EmailOptions): Promise<boolean> {
    if (!this.transporter) {
      console.log('Email service not configured, skipping email send')
      return false
    }
    
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || 'noreply@criclive.com',
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]*>/g, ''),
      }

      await this.transporter.sendMail(mailOptions)
      console.log(`Email sent successfully to ${options.to}`)
      return true
    } catch (error) {
      console.error('Error sending email:', error)
      return false
    }
  }

  // Test email configuration
  static async testConnection(): Promise<boolean> {
    if (!this.transporter) {
      console.log('Email service not configured')
      return false
    }
    
    try {
      await this.transporter.verify()
      console.log('Email service is ready')
      return true
    } catch (error) {
      console.error('Email service configuration error:', error)
      return false
    }
  }
}
